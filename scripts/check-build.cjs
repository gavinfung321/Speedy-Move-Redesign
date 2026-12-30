const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {root,sha,check} = require('./check-release-assets.cjs');
const lock = 'scripts/release-tools.json';
const tools = ['package.json', ...[
  'check-build.cjs','check-release-assets.cjs','check-release-origin.cjs',
  'check-demolition-images.cjs','check-consistency.cjs','check-inventories.cjs',
  'prepare-isolated-release.cjs','release-flow.cjs','release-pages.cjs','release-scope.cjs',
  'release-assets.test.cjs','release-flow.test.cjs','release-assets.json',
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
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,lock),'utf8')),reference,'Unexpected release lock');
  const actual=fingerprints(dir);
  for(const name of tools) assert.equal(actual[name],reference[name],'Unapproved release tooling: '+name);
  const scripts=JSON.parse(fs.readFileSync(path.join(dir,'package.json'))).scripts;
  assert.equal(scripts.build,'node scripts/check-build.cjs && next build');
  assert.equal(scripts['deploy:prod'],'node scripts/prepare-isolated-release.cjs --upload');
  console.log('Verified',tools.length,'release files');
}
async function buildGate(dir=root) {
  verifyTools(dir);
  require('./check-inventories.cjs').checkInventories(path.join(dir,'scripts'));
  await check(dir);
}
module.exports={buildGate,verifyTools,fingerprints,overlay:[...tools,lock]};
if(require.main===module) buildGate().catch(e=>{console.error(e.message);process.exitCode=1;});
