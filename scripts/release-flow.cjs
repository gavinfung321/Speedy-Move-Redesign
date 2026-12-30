const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {root,sha}=require('./check-release-assets.cjs');
const {buildGate,overlay}=require('./check-build.cjs');
const {sourceHash,current,parent}=require('./prepare-isolated-release.cjs');
const {prod,digest,pages,diff}=require('./release-pages.cjs');
const {audit}=require('./check-release-origin.cjs');
const idPattern=/^dpl_[a-zA-Z0-9]+$/;
const urlPattern=/^https:\/\/speedy-move-[a-z0-9-]+\.vercel\.app$/;
const write=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const assetHash=()=>sha(fs.readFileSync(path.join(__dirname,'release-assets.json')));
function cli(args,cwd=root) {
  // Dynamic arguments must be validated IDs or immutable deployment URLs.
  assert(args.every(x=>/^[A-Za-z0-9.:/_-]+$/.test(x)),'Unsafe CLI argument');
  const win=process.platform==='win32';
  return execFileSync(win?'cmd.exe':'vercel',win?['/d','/c','vercel.cmd',...args]:args,
    {cwd,stdio:['ignore','pipe','inherit'],encoding:'utf8',maxBuffer:16*1024*1024,timeout:900000}).trim();
}
function inspect(ref) {
  assert(ref===prod || idPattern.test(ref) || urlPattern.test(ref));
  const id=idPattern.test(ref)?ref:JSON.parse(cli(['inspect',ref,'--json'])).id;
  assert(idPattern.test(id),'Unrecognised deployment ID');
  return JSON.parse(cli(['api','/v13/deployments/'+id]));
}
function identity(info,project,id,url) {
  assert(idPattern.test(id) && info.id===id,'Deployment ID mismatch');
  assert(info.projectId===project && info.name==='speedy-move','Wrong project');
  assert(info.target==='production' && info.readyState==='READY','Expected ready production build');
  assert(urlPattern.test('https://'+info.url),'Invalid deployment URL');
  if(url) assert.equal('https://'+info.url,url,'Candidate URL mismatch');
}
function project() {
  const id=read(path.join(root,'.vercel/project.json')).projectId;
  assert.equal(id,'prj_90DwPsewIoyrCntOyXygqLmN3vu5','Unexpected Speedy Move project');
  return id;
}
function verifyStage(stage) {
  assert(fs.readFileSync(path.join(stage,'.vercel/project.json')).equals(fs.readFileSync(path.join(root,'.vercel/project.json'))),'Wrong project link');
}
function uploaded(output) {
  const result=JSON.parse(output);
  const build=result.deployment ?? result;
  assert(!result.error && !build.error && idPattern.test(build.id) && urlPattern.test(build.url)
    && build.readyState==='READY' && build.target==='production','Unexpected upload response. No promotion.');
  return build;
}
async function upload(stage,base,changes,previous) {
  assert.equal(current().deployment,previous.deployment);
  verifyStage(stage);
  const hash=sourceHash(stage);
  const projectId=project();
  identity(inspect(prod),projectId,previous.deployment);
  const cfg=JSON.parse(cli(['api','/v9/projects/'+projectId]));
  assert(cfg.id===projectId && cfg.autoAssignCustomDomains===false &&
    cfg.buildCommand==='node scripts/check-build.cjs && next build','Production safeguards changed');
  const {url,id}=uploaded(cli(['deploy','--prod','--skip-domain','--yes','--json'],stage));
  const info=inspect(id);
  identity(info,projectId,id,url);
  identity(inspect(prod),projectId,previous.deployment);
  assert.notEqual(info.id,previous.deployment);
  assert.equal(sourceHash(stage),hash,'Staged files changed during upload');
  const receipt={id:info.id,url,projectId,stage,sha256:hash,assetHash:assetHash(),
    previous:previous.deployment,rollbackFolder:previous.folder||path.join(parent,'candidate-3NvzaB'),
    previousSource:previous.sha256,base,changes,tooling:overlay};
  write(path.join(parent,info.id+'.json'),receipt);
  console.log('Staged only. Review',info.id,url);
}
function record(dir,receipt,approval,summary) {
  const time=new Date().toISOString();
  const next={deployment:receipt.id,sha256:receipt.sha256,folder:receipt.stage,
    previous:receipt.previous,rollbackFolder:receipt.rollbackFolder,assetHash:receipt.assetHash,
    changes:receipt.changes,tooling:receipt.tooling,approval,time,verification:summary};
  const temp=path.join(dir,receipt.id+'.next');
  write(path.join(dir,receipt.id+'.verified.json'),next);
  write(temp,next);
  fs.renameSync(temp,path.join(dir,'current.json'));
  return next;
}
function operations(dir) {
  return {
    inspect,project,pages,audit,assetHash,scope:require('./release-scope.cjs').scope,
    async stage(r) {
      verifyStage(r.stage);
      assert.equal(sourceHash(r.rollbackFolder),r.previousSource,'Rollback source drift');
      assert.equal(sourceHash(r.stage),r.sha256,'Staged source drift');
      await buildGate(r.stage);
    },
    promote:id=>cli(['promote',id,'--yes']),
    current:()=>current(dir), record:(...args)=>record(dir,...args)
  };
}
function checkScope(changes,plan) {
  const actual={};
  for(const {route,field} of changes) (actual[route]??=[]).push(field);
  for(const fields of Object.values(actual)) fields.sort();
  assert.deepEqual(actual,plan,'Page changes differ from approved routes and fields');
}
async function gate(r,approval,ops,plan) {
  assert(idPattern.test(r.id) && urlPattern.test(r.url) && r.id!==r.previous,'Invalid receipt');
  const checkIdentity=()=>{
    assert.equal(ops.current().deployment,r.previous,'Stale release record');
    assert.equal(ops.project(),r.projectId,'Wrong linked project');
    assert.equal(ops.assetHash(),r.assetHash,'Inventory drift');
    identity(ops.inspect(prod),r.projectId,r.previous);
    identity(ops.inspect(r.id),r.projectId,r.id,r.url);
  };
  checkIdentity();
  await ops.stage(r);
  const routes=ops.scope?.(r)||null;
  const mode=routes?'focused':'full';
  console.log('Release verification',mode,routes||'all routes');
  // Promotion rechecks both immutable page fingerprints and the production
  // baseline. The approved digest still binds the receipt, scope and exact diff.
  const candidate=async()=>routes && approval!==undefined
    ? ops.pages(r.url,routes)
    : await ops.audit(r.url,r.stage,routes) || ops.pages(r.url,routes);
  const [after,before]=routes
    ? await Promise.all([candidate(),ops.pages(prod,routes)])
    : [await candidate(),await ops.pages(prod,routes)];
  if(routes){
    assert(routes.length>0 && new Set(routes).size===routes.length,'Invalid release routes');
    for(const snapshot of [before,after])
      assert.deepEqual(Object.keys(snapshot).sort(),[...routes].sort(),'Incomplete release scope');
  }
  const report={receipt:r,mode,routes,changes:diff(before,after),candidate:digest(after)};
  const token=digest(report);
  checkIdentity();
  if(approval===undefined) return {report,token};
  assert.equal(approval,token,'Unapproved release differences. Review again.');
  checkScope(report.changes,plan);
  ops.promote(r.id);
  const live=()=>identity(ops.inspect(prod),r.projectId,r.id,r.url);
  live();
  const published=await ops.audit(prod,r.stage,routes) || await ops.pages(prod,routes);
  assert.equal(digest(published),report.candidate,'Live pages differ from candidate');
  await ops.stage(r);
  live();
  assert.equal(ops.current().deployment,r.previous,'Release record moved');
  return ops.record(r,token,{mode,routes,candidate:'passed',live:'passed',pages:Object.keys(after).length,
    assets:r.assetHash,pageHash:report.candidate});
}
async function main([action,id,approval,planPath,...extra]) {
  assert(idPattern.test(id) && !extra.length && ((action==='review' && approval===undefined && !planPath)
    || (action==='promote' && /^[a-f0-9]{64}$/.test(approval) && planPath)),'Expected review ID or promote ID APPROVED_DIGEST PLAN.json');
  const plan=planPath?read(planPath):undefined;
  const r=read(path.join(parent,id+'.json'));
  assert.equal(r.id,id);
  const lock=path.join(parent,'promotion.lock');
  if(action==='promote') {
    assert.equal(digest(read(path.join(parent,id+'.'+approval+'.review.json'))),approval,'Missing approved report');
    write(lock,{id,time:new Date().toISOString()});
  }
  try {
    const result=await gate(r,approval,operations(parent),plan);
    if(action==='review') {
      const file=path.join(parent,id+'.'+result.token+'.review.json');
      if(!fs.existsSync(file)) write(file,result.report);
      assert.equal(digest(read(file)),result.token);
      console.log('Review exact changes before authorising promotion:',file,JSON.stringify(result,null,2));
    } else console.log('Verified production release',result);
  } finally {
    if(action==='promote') fs.unlinkSync(lock);
  }
}
module.exports={gate,record,upload,uploaded};
if(require.main===module) main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1;});
