const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {root,validate,inventory} = require('./check-release-assets.cjs');
const {prepare} = require('./prepare-isolated-release.cjs');
const manifest = require('./release-assets.json');
test('persistent proof survives a new process but cannot bypass damaged files, cache or decoder changes',t=>{
  const dir=fixture(t),scripts=path.join(dir,'scripts'),pub=path.join(dir,'public');
  fs.mkdirSync(scripts);
  fs.copyFileSync(path.join(root,'scripts/check-release-assets.cjs'),path.join(scripts,'check-release-assets.cjs'));
  const lock=path.join(dir,'package-lock.json'),file=path.join(pub,'panel.svg');
  fs.writeFileSync(lock,'{}');
  const image='<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1"/></svg>';
  fs.writeFileSync(file,image);
  fs.writeFileSync(path.join(scripts,'release-assets.json'),JSON.stringify(inventory(pub)));
  const run=(key='a'.repeat(64))=>{
    const result=require('node:child_process').spawnSync(process.execPath,['-e',
      "const stats={};require('./scripts/check-release-assets.cjs').validate('.',require('./scripts/release-assets.json'),stats).then(()=>console.log(JSON.stringify(stats)))"],
      {cwd:dir,encoding:'utf8',env:{...process.env,NODE_PATH:path.join(root,'node_modules'),VERCEL:'1',SPEEDY_ASSET_CACHE_KEY:key}});
    if(result.status)throw Error(result.stderr);
    return JSON.parse(result.stdout);
  };
  assert.equal(run().fresh,1);
  assert.equal(run().reused,1);
  fs.writeFileSync(file,image.replace('1','2'));
  assert.throws(()=>run(),/SHA-256 mismatch/);
  fs.writeFileSync(file,image);
  const cache=path.join(dir,'.next/cache/speedy-images');
  fs.writeFileSync(path.join(cache,fs.readdirSync(cache)[0]),Buffer.alloc(32));
  assert.equal(run().fresh,1);
  assert.equal(run('b'.repeat(64)).fresh,1);
  assert.equal(run('').fresh,1);
  fs.writeFileSync(lock,'{"new":true}');
  assert.equal(run('b'.repeat(64)).fresh,1);
  assert.equal(run('b'.repeat(64)).reused,1);
  const checker=path.join(scripts,'check-release-assets.cjs');
  fs.appendFileSync(checker,'\n// unrelated cache maintenance\n');
  assert.equal(run('b'.repeat(64)).reused,1);
  fs.writeFileSync(checker,fs.readFileSync(checker,'utf8').replace('async function decode(name, bytes) {','async function decode(name, bytes) { /* revised */'));
  assert.equal(run('b'.repeat(64)).fresh,1);
  const update=()=>fs.writeFileSync(path.join(scripts,'release-assets.json'),JSON.stringify(inventory(pub)));
  const second=path.join(pub,'another.svg');
  fs.writeFileSync(second,image);
  update();
  assert.deepEqual(run('b'.repeat(64)),{fresh:1,reused:1});
  fs.writeFileSync(second,image.replace('1','2'));
  update();
  assert.deepEqual(run('b'.repeat(64)),{fresh:1,reused:1});
  fs.writeFileSync(second,'not an image');
  update();
  assert.throws(()=>run('b'.repeat(64)),/another.svg/);
  fs.writeFileSync(second,image);
  update();
  assert.deepEqual(run('b'.repeat(64)),{fresh:0,reused:2});
});
test('reuse requires a successful decode and fresh verification of the exact bytes and path',async t=>{
  const dir=fixture(t),pub=path.join(dir,'public'),file=path.join(pub,'cache-fixture.svg');
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1"/></svg>';
  fs.writeFileSync(file,svg);
  const expected=inventory(pub),stats={};
  await validate(dir,expected,stats);
  assert.deepEqual(stats,{fresh:1,reused:0});
  await validate(dir,expected,stats);
  assert.deepEqual(stats,{fresh:0,reused:1});
  fs.writeFileSync(file,svg.replace('1','2'));
  await assert.rejects(validate(dir,expected),/SHA-256 mismatch/);
  await validate(dir,inventory(pub),stats);
  assert.deepEqual(stats,{fresh:1,reused:0});
  fs.writeFileSync(file,'invalid');
  for(let i=0;i<2;i++)await assert.rejects(validate(dir,inventory(pub)),/cache-fixture.svg/);
  fs.unlinkSync(file);
  await assert.rejects(validate(dir,expected),/missing cache-fixture.svg/);
});

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'speedy-release-test-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  fs.mkdirSync(path.join(dir,'public'));
  return dir;
}

test('the original eleven missing Demolition files block preparation before staging',async t=>{
  const missing = ['case-hennessy','case-pacific-shop','office-price','office','price-hero',
    'restaurant','review-wong','shop-process','shop-reinstate','shop-types','shop']
    .map(n=>'demolition/'+n+'.webp');
  const dir=fixture(t);
  for (const name of missing) assert.ok(manifest[name],name);
  for (const name of Object.keys(manifest)) {
    if (missing.includes(name)) continue;
    const dest=path.join(dir,'public',name);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.copyFileSync(path.join(root,'public',name),dest);
  }
  await assert.rejects(prepare(dir,[]),e=>{
    assert.deepEqual(e.message.split('\n').slice(1),missing.map(n=>'missing '+n).sort());
    return true;
  });
});

test('deployment reads protected and changed bytes only, and still rejects missing files',async t=>{
  const {validateRelease,releaseAssets}=require('./check-release-assets.cjs');
  const dir=fixture(t),pub=path.join(dir,'public');
  const keys=Object.keys(manifest).filter(k=>/^(google.*\.html|[^/]+\.txt)$/.test(k));
  for(const k of keys)fs.copyFileSync(path.join(root,'public',k),path.join(pub,k));
  const write=(name,value)=>fs.writeFileSync(path.join(pub,name),value);
  write('existing.dat','old');write('updated.dat','old');
  const previous=inventory(pub);
  write('new.dat','new');write('updated.dat','new');
  const next=inventory(pub);
  assert.deepEqual([...releaseAssets(next,previous)].sort(),[...keys,'new.dat','updated.dat'].sort());
  assert.equal(await validateRelease(dir,next,previous),keys.length+2);
  write('new.dat','bad');
  await assert.rejects(validateRelease(dir,next,previous),/new.dat/);
  write('new.dat','new');fs.unlinkSync(path.join(pub,'existing.dat'));
  await assert.rejects(validateRelease(dir,next,previous),/missing existing.dat/);
});
test('case, extras, empty files, same-size changes and invalid images fail closed',async t=>{
  const dir=fixture(t), pub=path.join(dir,'public');
  const write=(name,data)=>fs.writeFileSync(path.join(pub,name),data);
  write('token.txt','123');
  write('photo.webp','broken');
  write('clip.mp4','video');
  write('Logo.svg','logo');
  const expected=inventory(pub);
  write('token.txt','456');
  write('clip.mp4','');
  write('extra.dat','extra');
  expected['logo.svg']=expected['Logo.svg'];
  delete expected['Logo.svg'];
  await assert.rejects(validate(dir,expected),e=>{
    for (const problem of ['missing logo.svg','unexpected Logo.svg','unexpected extra.dat',
      'clip.mp4: empty','token.txt: size or SHA-256 mismatch','photo.webp:'])
      assert.ok(e.message.includes(problem),e.message);
    return true;
  });
});

test('local proof reuse catches same-size changes and missing files after copying',async t=>{
  const cold=!!process.env.CI || process.env.VERCEL==='1';
  const parent=path.join(os.homedir(),'.speedy-move','releases');
  fs.mkdirSync(parent,{recursive:true});
  const setup=()=>{
    const dir=fs.mkdtempSync(path.join(parent,'proof-test-'));
    t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
    fs.mkdirSync(path.join(dir,'scripts'));
    fs.mkdirSync(path.join(dir,'public'));
    return dir;
  };
  const a=setup(),b=setup(),file=d=>path.join(d,'public','sample.txt');
  fs.writeFileSync(file(a),'123');
  const expected=inventory(path.join(a,'public'));
  for(const d of [a,b])fs.writeFileSync(path.join(d,'scripts/release-assets.json'),JSON.stringify(expected));
  const stats={};
  await validate(a,expected,stats);
  assert.equal(stats.skipped??0,0);
  require('./check-release-assets.cjs').copyPublic(file(a),file(b));
  await validate(b,expected,stats);
  assert.equal(stats.skipped??0,cold?0:1);
  fs.writeFileSync(file(b),'456');
  await assert.rejects(validate(b,expected),/SHA-256 mismatch/);
  fs.unlinkSync(file(b));
  await assert.rejects(validate(b,expected),/missing sample/);
});
