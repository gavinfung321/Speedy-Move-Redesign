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

function isImage(name){return /\.(ico|webp|png|jpe?g|svg|gif|avif)$/i.test(name);}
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
    if(sha(JSON.stringify(expected))!==sha(JSON.stringify(JSON.parse(fs.readFileSync(path.join(dir,'scripts','release-assets.json'),'utf8')))))return;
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
    const identity=JSON.stringify(['images-v3',sha([isImage,decode].map(fn=>fn.toString().replace(/\r\n/g,'\n')).join('\n')),
      sha(fs.readFileSync(path.join(root,'package-lock.json'))),process.platform,process.arch,
      process.versions.node,sharp.versions,remote?'vercel':'local']);
    // One atomic signed index avoids thousands of cache file reads. Membership
    // is per exact path, length and digest, independent of other inventory edits.
    const sign=payload=>crypto.createHmac('sha256',key).update(identity).update('\0').update(payload).digest();
    const file=path.join(folder,sha(identity)+'.proof');
    let entries=new Set();
    try{
      const st=fs.lstatSync(file);
      if(st.isFile() && st.size>32 && st.size<=8388608){
        const bytes=fs.readFileSync(file),payload=bytes.subarray(32);
        if(crypto.timingSafeEqual(bytes.subarray(0,32),sign(payload))){
          const rows=JSON.parse(payload.toString('utf8'));
          if(Array.isArray(rows)&&rows.every(x=>typeof x==='string'))entries=new Set(rows);
        }
      }
    }catch{} // Missing, truncated or unreadable proof is a cache miss.
    const current=new Set();
    return {has(image){current.add(image);return entries.has(image);},save(){
      if([...current].every(image=>entries.has(image)))return;
      try{
        fs.mkdirSync(folder,{recursive:true,mode:0o700});
        const tmp=file+'.'+crypto.randomUUID();
        // Checking a rollback folder must not evict the new candidate's images.
        const combined=new Set([...entries,...current]);
        const payload=Buffer.from(JSON.stringify([...(combined.size>10000?current:combined)].sort()));
        fs.writeFileSync(tmp,Buffer.concat([sign(payload),payload]),{flag:'wx',mode:0o600});
        fs.renameSync(tmp,file);
      }catch{console.warn('Image proof unavailable. Future runs will decode again.');}
    }};
  }catch{return undefined;}
}
const decoded=new Set();
// Trusted local release trees only. A new build host always verifies its own bytes.
const verifiedLocal=new Map();
function stamp(file){
  const s=fs.lstatSync(file,{bigint:true});
  if(!s.isFile())throw Error('Not a regular asset');
  return JSON.stringify([path.resolve(file),s.dev,s.ino,s.size,s.birthtimeNs,s.ctimeNs,s.mtimeNs].map(String));
}
function copyPublic(from,to){
  const prior=verifiedLocal.get(path.resolve(from));
  const trusted=prior && prior.stamp===stamp(from);
  fs.copyFileSync(from,to,fs.constants.COPYFILE_EXCL);
  if(trusted){
    const after=stamp(to);
    if(stamp(from)!==prior.stamp)throw Error('Asset changed during copy: '+from);
    verifiedLocal.set(path.resolve(to),{stamp:after,key:prior.key});
  }
}
async function validate(dir, expected, stats, selected) {
  if (!fs.readdirSync(dir).includes('public')) throw Error('Missing public directory');
  const pub = path.join(dir,'public');
  if (fs.lstatSync(pub).isSymbolicLink()) throw Error('Linked public directory');
  const actual = new Set(files(pub));
  const errors = [];
  // Local offline preflight may have unpublished files. Only the isolated
  // package, its base and the hosting build must match the shipping file list.
  const workspace=selected && path.resolve(dir)===root && !process.env.VERCEL && !process.env.CI;
  if(!workspace)for (const name of actual) if (!Object.hasOwn(expected,name)) errors.push('unexpected '+name);
  // Packaging still rejects missing or unapproved filenames. Do not read
  // or decode the bytes of unchanged media in the deployment path.
  const work = Object.entries(expected).filter(([name])=>!selected||selected.has(name));
  const count=work.length;
  if(selected)for(const name of Object.keys(expected))if(!selected.has(name)&&!actual.has(name))errors.push('missing '+name);
  const proof=proofStore(dir,expected);
  let fresh=0,reused=0,skipped=0;
  const pending=[];
  const local=proof && !process.env.CI && process.env.VERCEL!=='1' &&
    path.dirname(path.resolve(dir))===path.join(require('node:os').homedir(),'.speedy-move','releases');
  await Promise.all(Array.from({length:3},async()=>{
    while (work.length) {
      const [name,[size,hash]] = work.pop();
      if (!actual.has(name)) {errors.push('missing '+name); continue;}
      try {
        const file=path.resolve(pub,name);
        const key=JSON.stringify([name,size,hash]);
        const before=stamp(file);
        const memo=verifiedLocal.get(file);
        const token=JSON.stringify(['local-file',before,key]);
        const image=isImage(name);
        const reusable=local && size>0 && name!==expectedKey && name!=='google742f32473356b21d.html';
        const known=reusable && proof.has(token);
        if(reusable && (known || (memo?.stamp===before && memo.key===key))){
          pending.push([file,{stamp:before,key}]);
          if(image){proof.has(key);reused++;}
          skipped++;
          continue;
        }
        const bytes=fs.readFileSync(file);
        if(before!==stamp(file))throw Error('File changed while reading');
        if(reusable)pending.push([file,{stamp:before,key}]);
        if (!bytes.length) throw Error('empty');
        if (bytes.length!==size || sha(bytes)!==hash) throw Error('size or SHA-256 mismatch');
        if (name==='google742f32473356b21d.html' && bytes.toString()!=='google-site-verification: '+name)
          throw Error('invalid Google verification');
        if (name.endsWith('.txt') && name===expectedKey && bytes.toString()!==name.slice(0,-4))
          throw Error('invalid IndexNow key');
        if (isImage(name)) {
          const key=JSON.stringify([name,size,hash]);
          if(proof?.has(key)||decoded.has(key))reused++;
          else {
            await decode(name,bytes);
            fresh++;
          }
        }
      } catch(e) {errors.push(name+': '+e.message);}
    }
  }));
  if (errors.length) throw Error('Release blocked. '+errors.length+' asset errors\n'+errors.sort().join('\n'));
  for(const [name,[size,hash]] of Object.entries(expected))
    if((!selected||selected.has(name)) && isImage(name))decoded.add(JSON.stringify([name,size,hash]));
  for(const [file,record] of pending)verifiedLocal.set(file,record);
  proof?.save();
  if(stats)Object.assign(stats,{fresh,reused},local?{skipped}:{});
  if(require.main===module || /(?:prepare-isolated-release|release-flow|check-build)\.cjs$/.test(process.argv[1]||''))
    require('./release-timing.cjs').detail('Asset bytes read:',count-skipped,'local proofs reused:',skipped,'images decoded:',fresh);
  return count;
}

const expectedKey = '6uct4kw7h37cgpza98e8cytjfs5a8unp.txt';
// Accept only the exact reviewed predecessor inventories and the
// exact previous manifest in an isolated tree, never an arbitrary subset.
const termsInventory='17987fb93c3182b304b0068a79a17256fd7aa19c5bdee3cfad2af642cd83cd48';
const residentialInventory='90971eaa1889e1d9035a1a8f416dfceb6bdd52e79b13bf0e2ad43f82e73edba1';
const renovationInventory='ce68cd21e18995ffd24cc07fd906140a0d8a7910c97e7bb6a332d486be98b5f2';
const combinedInventory='38e65527752823a70138a0def6f42ccf10f047f3fdec635a2d8439eeb819eec1';
function inventoryFor(dir){
  const file=path.join(dir,'scripts/release-assets.json');
  const local=fs.readFileSync(path.join(__dirname,'release-assets.json'));
  if(!fs.existsSync(file))return JSON.parse(local);
  const bytes=fs.readFileSync(file);
  if(bytes.equals(local))return JSON.parse(local);
  // Verified pre-washer rollback inventory.
  if(sha(local)==='fe62cbd35d6176d52039e26c8c00b9caf55b148ffa44757f55eda424f1581f01' && sha(bytes)==='60bcbc98849206207c8f052b446595d28213d4cfb8f58fb8275aedf29952bc81')return JSON.parse(bytes);
  const outdoorInventory='0043d2e071bb42148a2344af4ebe6b1c6f03271b609cca48ecf0f7649801d1b8';
  if(sha(local)==='60bcbc98849206207c8f052b446595d28213d4cfb8f58fb8275aedf29952bc81' &&
      [combinedInventory,outdoorInventory,'b73292e4636be86f211488be3baf75569b6146f0bebd282aaa72bcd350545bc4'].includes(sha(bytes)))return JSON.parse(bytes);
  // Allow the verified production inventory when the workspace also has
  // four unpublished massage-chair assets. Never include them in 16P.
  if(sha(local)==='b73292e4636be86f211488be3baf75569b6146f0bebd282aaa72bcd350545bc4' &&
     sha(bytes)===combinedInventory)return JSON.parse(bytes);
  const prior=[termsInventory,'1ffa28d3521d8a702780550a44c56567aa2e4e05521df932fae15647f1c086d8'];
  if(sha(local)===combinedInventory)prior.push(residentialInventory,renovationInventory);
  if(![residentialInventory,combinedInventory].includes(sha(local))||!prior.includes(sha(bytes)))
    throw Error('Unapproved isolated inventory');
  return JSON.parse(bytes);
}
function releaseAssets(expected,previous){
  const selected=new Set([expectedKey,'google742f32473356b21d.html']);
  for(const name of selected)if(!Object.hasOwn(expected,name))throw Error('Missing protected asset '+name);
  for(const name of Object.keys(expected)){
    if(/^(google.*\.html|[^/]+\.txt)$/.test(name) || (previous &&
      JSON.stringify(previous[name])!==JSON.stringify(expected[name])))selected.add(name);
  }
  return selected;
}
async function validateRelease(dir,expected,previous){
  return validate(dir,expected,undefined,releaseAssets(expected,previous));
}
async function checkRelease(dir,rollback){
  const previous=rollback?JSON.parse(fs.readFileSync(path.join(rollback,'scripts/release-assets.json'),'utf8')):null;
  const count=await validateRelease(dir,inventoryFor(dir),previous);
  require('./release-timing.cjs').detail('Verified',count,'protected or changed public files');
}
async function check(dir) {
  const expected = inventoryFor(dir);
  for (const name of [expectedKey,'google742f32473356b21d.html'])
    if (!expected[name]) throw Error('Missing protected asset in inventory: '+name);
  const count = await validate(dir,expected);
  console.log('Verified',count,'public files including',Object.keys(expected).filter(n=>n.startsWith('demolition/')).length,'Demolition assets in',dir);
}
module.exports = {checkRelease,validateRelease,releaseAssets,copyPublic,residentialInventory,termsInventory,inventoryFor,files,inventory,sha,validate,check,root};
if (require.main===module) check(path.resolve(process.argv[2]||root)).catch(e=>{console.error(e.message);process.exitCode=1;});
