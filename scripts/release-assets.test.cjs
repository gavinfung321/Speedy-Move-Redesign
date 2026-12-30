const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {root,validate,inventory} = require('./check-release-assets.cjs');
const {prepare} = require('./prepare-isolated-release.cjs');
const manifest = require('./release-assets.json');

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
