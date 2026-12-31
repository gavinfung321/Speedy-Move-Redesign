const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {root,sha,checkRelease} = require('./check-release-assets.cjs');
const lock = 'scripts/release-tools.json';
const tools = ['package.json', ...[
  'check-build.cjs','check-release-assets.cjs','check-release-origin.cjs',
  'check-demolition-images.cjs','check-consistency.cjs','check-inventories.cjs','check-order-recovery.cjs',
  'prepare-isolated-release.cjs','release-flow.cjs','release-pages.cjs','release-scope.cjs','release-timing.cjs','release-session.cjs',
  'release-tests.cjs','release-assets.test.cjs','release-flow.test.cjs','release-assets.json',
  'indexnow.mjs','indexnow-legacy.json','indexnow.test.mjs','release-source.json'
].map(name=>'scripts/'+name)];

function fingerprints(dir) {
  return Object.fromEntries(tools.map(name=>{
    const file=path.join(dir,name);
    assert(fs.lstatSync(file).isFile(),name);
    return [name,sha(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'))];
  }));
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
  console.log('Verified',tools.length,'release files');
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
module.exports={buildGate,verifyTools,fingerprints,overlay:[...tools,lock]};
if(require.main===module) buildGate().catch(e=>{console.error(e.message);process.exitCode=1;});
