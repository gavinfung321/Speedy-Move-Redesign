const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const sharp = require('sharp');
const root = path.resolve(__dirname, '..');
const sha = data => createHash('sha256').update(data).digest('hex');

// Enumerate actual directory entries. Looking up expected names alone misses
// incorrect capitalisation on Windows.
function files(dir, prefix = '') {
  const names = [];
  for (const item of fs.readdirSync(dir, {withFileTypes:true})) {
    const name = prefix + item.name;
    if (item.isDirectory()) names.push(...files(path.join(dir,item.name),name+'/'));
    else if (item.isFile()) names.push(name);
    else throw Error('Unsupported link or special file: '+name);
  }
  return names.sort();
}

function inventory(dir) {
  return Object.fromEntries(files(dir).map(name => {
    const data = fs.readFileSync(path.join(dir,name));
    return [name, [data.length, sha(data)]];
  }));
}

async function decode(name, bytes) {
  if (/\.ico$/i.test(name)) {
    // The approved favicon contains PNG frames.
    const count = bytes.readUInt16LE(4);
    if (!count) throw Error('empty icon');
    for (let i=0;i<count;i++) {
      const offset = bytes.readUInt32LE(18+16*i);
      await sharp(bytes.subarray(offset,offset+bytes.readUInt32LE(14+16*i))).raw().toBuffer();
    }
  } else if (/\.(webp|png|jpe?g|svg|gif|avif)$/i.test(name)) {
    await sharp(bytes,{failOn:'error'}).raw().toBuffer();
  }
}

// Only a complete, successful validation can create a reusable proof.
// The signing key lives outside the release tree and outside the build cache.
function proofStore(dir,expected){
  try{
    const remote=process.env.VERCEL==='1';
    const home=path.join(require('node:os').homedir(),'.speedy-move');
    const folder=remote?path.join(root,'.next','cache','speedy-images'):path.join(home,'image-proofs');
    if(!fs.existsSync(path.join(dir,'scripts','release-assets.json')))return;
    const manifest=sha(JSON.stringify(expected));
    if(manifest!==sha(JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname,'release-assets.json'),'utf8')))))return;
    const crypto=require('node:crypto');
    let key;
    if(remote){
      const secret=process.env.SPEEDY_ASSET_CACHE_KEY;
      if(!/^[a-f0-9]{64}$/i.test(secret||''))return;
      key=Buffer.from(secret,'hex');
    }else{
      if(process.env.CI)return;
      const file=path.join(home,'image-proof.key');
      fs.mkdirSync(home,{recursive:true,mode:0o700});
      if(!fs.existsSync(file))fs.writeFileSync(file,crypto.randomBytes(32),{flag:'wx',mode:0o600});
      const stat=fs.lstatSync(file);
      if(!stat.isFile()||stat.size!==32||(process.platform!=='win32'&&(stat.mode&0o077)))return;
      key=fs.readFileSync(file);
    }
    const identity=JSON.stringify([manifest,sha(fs.readFileSync(__filename)),
      sha(fs.readFileSync(path.join(root,'package-lock.json'))),process.platform,process.arch,
      process.versions.node,sharp.versions,remote?'vercel':'local']);
    const signature=crypto.createHmac('sha256',key).update(identity).digest();
    const file=path.join(folder,sha(identity)+'.proof');
    let valid=false;
    try{
      const st=fs.lstatSync(file);
      valid=st.isFile()&&st.size===signature.length&&crypto.timingSafeEqual(fs.readFileSync(file),signature);
    }catch{} // Missing, truncated or unreadable proof is a cache miss.
    return {valid,save(){
      if(valid)return;
      try{
        fs.mkdirSync(folder,{recursive:true,mode:0o700});
        const tmp=file+'.'+crypto.randomUUID();
        fs.writeFileSync(tmp,signature,{flag:'wx',mode:0o600});
        fs.renameSync(tmp,file);
      }catch{console.warn('Image proof unavailable. Future runs will decode again.');}
    }};
  }catch{return undefined;}
}
const decoded=new Set();
async function validate(dir, expected, stats) {
  if (!fs.readdirSync(dir).includes('public')) throw Error('Missing public directory');
  const pub = path.join(dir,'public');
  if (fs.lstatSync(pub).isSymbolicLink()) throw Error('Linked public directory');
  const actual = new Set(files(pub));
  const errors = [];
  for (const name of actual) if (!Object.hasOwn(expected,name)) errors.push('unexpected '+name);
  const work = Object.entries(expected);
  const proof=proofStore(dir,expected);
  let fresh=0,reused=0;
  await Promise.all(Array.from({length:3},async()=>{
    while (work.length) {
      const [name,[size,hash]] = work.pop();
      if (!actual.has(name)) {errors.push('missing '+name); continue;}
      try {
        const bytes = fs.readFileSync(path.join(pub,name));
        if (!bytes.length) throw Error('empty');
        if (bytes.length!==size || sha(bytes)!==hash) throw Error('size or SHA-256 mismatch');
        if (name==='google742f32473356b21d.html' && bytes.toString()!=='google-site-verification: '+name)
          throw Error('invalid Google verification');
        if (name.endsWith('.txt') && name===expectedKey && bytes.toString()!==name.slice(0,-4))
          throw Error('invalid IndexNow key');
        if (/\.(ico|webp|png|jpe?g|svg|gif|avif)$/i.test(name)) {
          const key=JSON.stringify([name,size,hash]);
          if(proof?.valid||decoded.has(key))reused++;
          else {
            await decode(name,bytes);
            decoded.add(key);
            fresh++;
          }
        }
      } catch(e) {errors.push(name+': '+e.message);}
    }
  }));
  if (errors.length) throw Error('Release blocked. '+errors.length+' asset errors\n'+errors.sort().join('\n'));
  proof?.save();
  if(stats)Object.assign(stats,{fresh,reused});
  if(require.main===module || /(?:prepare-isolated-release|release-flow|check-build)\.cjs$/.test(process.argv[1]||''))
    console.log('Images decoded:',fresh,'reused after byte verification:',reused);
  return actual.size;
}

const expectedKey = '6uct4kw7h37cgpza98e8cytjfs5a8unp.txt';
async function check(dir) {
  const expected = require('./release-assets.json');
  for (const name of [expectedKey,'google742f32473356b21d.html'])
    if (!expected[name]) throw Error('Missing protected asset in inventory: '+name);
  const count = await validate(dir,expected);
  console.log('Verified',count,'public files including',Object.keys(expected).filter(n=>n.startsWith('demolition/')).length,'Demolition assets in',dir);
}
module.exports = {files,inventory,sha,validate,check,root};
if (require.main===module) check(path.resolve(process.argv[2]||root)).catch(e=>{console.error(e.message);process.exitCode=1;});
