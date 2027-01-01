const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {root,sha,checkRelease} = require('./check-release-assets.cjs');
const lock = 'scripts/release-tools.json';
const tools = ['package.json', ...[
  'check-build.cjs','check-release-assets.cjs','check-release-origin.cjs',
  'check-demolition-images.cjs','check-consistency.cjs','check-inventories.cjs','check-order-recovery.cjs',
  'prepare-isolated-release.cjs','release-flow.cjs','release-pages.cjs','release-scope.cjs','release-timing.cjs','release-session.cjs','release-workspace.cjs',
  'release-tests.cjs','release-preflight.cjs','release-assets.test.cjs','release-flow.test.cjs','release-assets.json',
  'indexnow.mjs','indexnow-legacy.json','indexnow.test.mjs','release-source.json'
].map(name=>'scripts/'+name)];

function toolHash(dir,name) {
  const file=path.join(dir,name);
  assert(fs.lstatSync(file).isFile(),name);
  return sha(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'));
}
const checker='scripts/check-consistency.cjs';
function verifyChecker(dir=root) {
  const expected=JSON.parse(fs.readFileSync(path.join(dir,lock),'utf8'))[checker];
  const actual=toolHash(dir,checker);
  if(actual!==expected)throw Error('Checker changed since review. Inspect the diff before updating the lock (see AGENTS.md).\nRecorded: '+expected+'\nCurrent:  '+actual);
  return actual;
}
function approveChecker(dir,prior,reviewed) {
  assert.match(prior,/^[a-f0-9]{64}$/);
  assert.match(reviewed,/^[a-f0-9]{64}$/);
  assert.notEqual(prior,reviewed,'No checker change');
  const file=path.join(dir,lock),temp=file+'.review';
  const fd=fs.openSync(temp,'wx');
  let replaced=false;
  try {
    const original=fs.readFileSync(file,'utf8'),pins=JSON.parse(original);
    assert.equal(pins[checker],prior,'Checker approval is stale');
    assert.equal(toolHash(dir,checker),reviewed,'Checker changed during review');
    pins[checker]=reviewed;
    assert.deepEqual(fingerprints(dir),pins,'Other release tooling changed');
    fs.writeFileSync(fd,JSON.stringify(pins,null,2)+'\n');
    assert.equal(fs.readFileSync(file,'utf8'),original,'Release lock changed during review');
    assert.equal(toolHash(dir,checker),reviewed,'Checker changed during review');
    fs.renameSync(temp,file);
    replaced=true;
  } finally {
    fs.closeSync(fd);
    if(!replaced)fs.rmSync(temp,{force:true});
  }
  verifyChecker(dir);
}
function fingerprints(dir) {
  return Object.fromEntries(tools.map(name=>[name,toolHash(dir,name)]));
}
function verifyTools(dir) {
  const reference=JSON.parse(fs.readFileSync(path.join(root,lock),'utf8'));
  if(path.resolve(dir)!==path.resolve(root)){
    const {inventoryFor}=require('./check-release-assets.cjs');
    inventoryFor(dir);
    reference['scripts/release-assets.json']=sha(fs.readFileSync(path.join(dir,'scripts/release-assets.json'),'utf8').replace(/\r\n/g,'\n'));
  }
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,lock),'utf8')),reference,'Unexpected release lock');
  const actual=fingerprints(dir);
  for(const name of tools) assert.equal(actual[name],reference[name],'Unapproved release tooling: '+name);
  const scripts=JSON.parse(fs.readFileSync(path.join(dir,'package.json'))).scripts;
  assert.equal(scripts.build,'node scripts/check-build.cjs && next build');
  assert.equal(scripts['deploy:prod'],'node scripts/prepare-isolated-release.cjs --upload');
  require('./release-timing.cjs').detail('Verified',tools.length,'release files');
}
async function buildGate(dir=root,rollback) {
  verifyTools(dir);
  // Older isolated bases can legitimately predate both guides. Any part of
  // this release in the candidate requires the complete bilingual set.
  if (['content/bodies/removal-order-guide.html','content/bodies/zh-removal-order-guide.html',
       'components/order-contents.tsx','app/[...slug]/ubw.module.css'].some(file=>fs.existsSync(path.join(dir,file))) ||
      ['pages.json','body-index.json','language-pairs.json','blog-posts.json','blog-covers.json',
       'bodies/9270.html','bodies/12005.html'].some(name=>
        /buildings-department-removal-order-guide|屋宇署清拆令指南/.test(fs.readFileSync(path.join(dir,'content',name),'utf8')))) {
    require('./check-order-recovery.cjs')(dir);
  }
  require('./check-inventories.cjs').checkInventories(path.join(dir,'scripts'));
  await checkRelease(dir,rollback);
}
module.exports={buildGate,verifyTools,verifyChecker,approveChecker,fingerprints,overlay:[...tools,lock]};
if(require.main===module) buildGate().catch(e=>{console.error(e.message);process.exitCode=1;});
