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

async function validate(dir, expected) {
  if (!fs.readdirSync(dir).includes('public')) throw Error('Missing public directory');
  const pub = path.join(dir,'public');
  if (fs.lstatSync(pub).isSymbolicLink()) throw Error('Linked public directory');
  const actual = new Set(files(pub));
  const errors = [];
  for (const name of actual) if (!Object.hasOwn(expected,name)) errors.push('unexpected '+name);
  const work = Object.entries(expected);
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
        await decode(name,bytes);
      } catch(e) {errors.push(name+': '+e.message);}
    }
  }));
  if (errors.length) throw Error('Release blocked. '+errors.length+' asset errors\n'+errors.sort().join('\n'));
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
