const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const execFile=require('node:util').promisify(require('node:child_process').execFile);
const {timed,report:timingReport}=require('./release-timing.cjs');
const {root,sha}=require('./check-release-assets.cjs');
const {buildGate,overlay}=require('./check-build.cjs');
const {sourceHash,current,parent}=require('./prepare-isolated-release.cjs');
const {prod,digest,pages,diff}=require('./release-pages.cjs');
const {audit}=require('./check-release-origin.cjs');
const idPattern=/^dpl_[a-zA-Z0-9]+$/;
const urlPattern=/^https:\/\/speedy-move-[a-z0-9-]+\.vercel\.app$/;
const write=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const assetHash=(stage=root)=>{
  require('./check-release-assets.cjs').inventoryFor(stage);
  return sha(fs.readFileSync(path.join(stage,'scripts/release-assets.json')));
};
function cli(args,cwd=root) {
  // Dynamic arguments must be validated IDs or immutable deployment URLs.
  assert(args.every(x=>/^[A-Za-z0-9.:/_-]+$/.test(x)),'Unsafe CLI argument');
  const win=process.platform==='win32';
  return execFileSync(win?'cmd.exe':'vercel',win?['/d','/c','vercel.cmd',...args]:args,
    {cwd,stdio:['ignore','pipe','inherit'],encoding:'utf8',maxBuffer:16*1024*1024,timeout:900000}).trim();
}
// Only independent reads may overlap. Drain both on failure before releasing
// a promotion lock or starting the next phase.
async function parallel(...tasks){
  const results=await Promise.allSettled(tasks.map(fn=>Promise.resolve().then(fn)));
  const failed=results.find(r=>r.status==='rejected');
  if(failed)throw failed.reason;
  return results.map(r=>r.value);
}
async function api(endpoint,request=fetch,diagnostic=false){
  const events=/^\/v3\/deployments\/dpl_[a-zA-Z0-9]+\/events\?limit=500$/.test(endpoint);
  assert((diagnostic&&events)||/^\/(v13\/deployments\/(speedy-move\.com|dpl_[a-zA-Z0-9]+)|v9\/projects\/prj_[a-zA-Z0-9]+)$/.test(endpoint),'Unexpected API path');
  const token=process.env.VERCEL_TOKEN;
  if(token){
    const {orgId}=read(path.join(root,'.vercel/project.json'));
    assert(/^team_[a-zA-Z0-9]+$/.test(orgId),'Invalid team');
    const response=await request('https://api.vercel.com'+endpoint+(events?'&':'?')+'teamId='+orgId,{
      method:'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(diagnostic?4000:30000),
      headers:{Authorization:'Bearer '+token,'Cache-Control':'no-cache'}
    });
    assert.equal(response.status,200,'Vercel identity read failed: HTTP '+response.status);
    return response.json();
  }
  // No explicit API credential. Keep using the existing authenticated CLI.
  const win=process.platform==='win32';
  const args=['api',endpoint];
  const {stdout}=await execFile(win?'cmd.exe':'vercel',win?['/d','/c','vercel.cmd',...args]:args,
    {cwd:root,encoding:'utf8',maxBuffer:16*1024*1024,timeout:diagnostic?4000:900000,windowsHide:true});
  return JSON.parse(stdout);
}
async function readBuild(id){
  assert(idPattern.test(id));
  const info=await api('/v13/deployments/'+id,fetch,true);
  identity(info,project(),id);
  const events=await api('/v3/deployments/'+id+'/events?limit=500',fetch,true);
  return {info,events};
}
async function inspect(ref,get=api) {
  assert(ref===prod || idPattern.test(ref),'Unrecognised deployment reference');
  const info=await get('/v13/deployments/'+(ref===prod?new URL(prod).hostname:ref));
  assert(idPattern.test(info.id),'Unrecognised deployment ID');
  return info;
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
async function deployIsolated(stage){
  const win=process.platform==='win32';
  const args=['deploy','--prod','--skip-domain','--yes','--json'];
  const job=execFile(win?'cmd.exe':'vercel',win?['/d','/c','vercel.cmd',...args]:args,
    {cwd:stage,encoding:'utf8',maxBuffer:16*1024*1024,timeout:900000,windowsHide:true});
  job.child.stderr.pipe(process.stderr,{end:false});
  return uploaded((await job).stdout);
}
async function prepareComparison(stage,previous,readPages=pages){
  const rollbackFolder=previous.folder||path.join(parent,'candidate-3NvzaB');
  assert.equal(sourceHash(rollbackFolder),previous.sha256,'Rollback source drift during build');
  // No deployment URL exists yet. Never infer a component's consumers or
  // expand an unknown scope into a speculative sitewide crawl.
  const routes=require('./release-scope.cjs').scope({stage,rollbackFolder});
  require('./release-scope.cjs').requireScope(routes);
  const old=read(path.join(rollbackFolder,'content/pages.json'));
  const added=routes.filter(p=>!old.some(row=>row.path===p));
  const before=await readPages(prod,routes,added);
  assert.deepEqual(Object.keys(before).sort(),[...routes].sort(),'Incomplete build-time baseline');
  return {routes,baseline:digest(before)};
}
// Only this process can issue a one-use preflight for an upload.
const preflights=new WeakMap();
async function productionRead(previous){
  const projectId=project(),start=performance.now();
  const [info,cfg]=await timed('Production identity and project settings',()=>parallel(
    ()=>inspect(prod),()=>api('/v9/projects/'+projectId)));
  identity(info,projectId,previous.deployment);
  assert(cfg.id===projectId && cfg.autoAssignCustomDomains===false &&
    cfg.buildCommand==='node scripts/check-build.cjs && next build','Production safeguards changed');
  return {projectId,start,deployment:previous.deployment};
}
function inputHash(changes,dir=root){
  return digest([...changes].sort().map(name=>{
    assert(/^(app|components|lib|content|scripts)\/|^(package(-lock)?\.json|next\.config\.ts|proxy\.ts|tsconfig\.json|postcss\.config\.mjs)$/.test(name)
      && name.split('/').every(part=>part&&!part.startsWith('.')&&!/[\\:]/.test(part)),'Invalid recovery input');
    const file=path.join(dir,name);
    assert(fs.lstatSync(file).isFile(),'Missing selected source');
    return [name,sha(fs.readFileSync(file))];
  }));
}
async function prepareUpload(previous,work,changes){
  require('./release-workspace.cjs')();
  require('./check-build.cjs').verifyTools(root);
  const inputs=inputHash(changes);
  const [proof,stage]=await parallel(()=>productionRead(previous),work);
  const ticket={};
  preflights.set(ticket,{...proof,inputs});
  return {stage,ticket};
}
async function upload(stage,base,changes,previous,ticket) {
  require('./release-workspace.cjs')();
  assert.equal(current().deployment,previous.deployment);
  verifyStage(stage);
  const projectId=project();
  const proof=preflights.get(ticket);
  preflights.delete(ticket);
  const hash=sourceHash(stage);
  if(!proof || proof.projectId!==projectId || proof.deployment!==previous.deployment ||
     performance.now()-proof.start>5000)await productionRead(previous);
  assert.equal(current().deployment,previous.deployment);
  assert.equal(project(),projectId);
  verifyStage(stage);
  assert.equal(inputHash(changes),proof?.inputs,'Selected files changed during preparation');
  const [{url,id},comparison]=await parallel(
    ()=>timed('Vercel upload and build',()=>deployIsolated(stage)),
    ()=>timed('Rollback, source scope and baseline during build',()=>prepareComparison(stage,previous)));
  const [info,baseline]=await timed('Check staged ID and live alias',()=>parallel(()=>inspect(id),()=>inspect(prod)));
  identity(info,projectId,id,url);
  identity(baseline,projectId,previous.deployment);
  assert.notEqual(info.id,previous.deployment);
  assert.equal(sourceHash(stage),hash,'Staged files changed during upload');
  const receipt={id:info.id,url,projectId,stage,sha256:hash,assetHash:assetHash(stage),
    previous:previous.deployment,rollbackFolder:previous.folder||path.join(parent,'candidate-3NvzaB'),
    previousSource:previous.sha256,base,changes,tooling:overlay,comparison,
    inputs:proof.inputs,planHash:process.env.SPEEDY_SESSION_PLAN_HASH||null};
  write(path.join(parent,info.id+'.json'),receipt);
  console.log('Staged only. Review',info.id,url);
  return info.id;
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
// Detect edits made while live reads are in flight, even after the local
// byte checks have finished. Never use this stamp instead of checking bytes.
function treeStamp(r){
  const {files}=require('./check-release-assets.cjs');
  return digest([r.stage,r.rollbackFolder].map(dir=>files(dir).filter(n=>dir===r.stage||!n.startsWith('public/')).sort().map(name=>{
    const st=fs.lstatSync(path.join(dir,name),{bigint:true});
    assert(st.isFile(),'Unexpected release entry');
    return [name,String(st.ino),String(st.size),String(st.ctimeNs),String(st.mtimeNs)];
  })));
}
function operations(dir) {
  return {
    treeStamp,
    inspect,project,pages,audit,assetHash,
    localScope:r=>require('./release-scope.cjs').scope(r),
    async baseline(r,routes){
      const old=JSON.parse(fs.readFileSync(path.join(r.rollbackFolder,'content/pages.json')));
      const added=routes.filter(p=>!old.some(row=>row.path===p));
      const before=await pages(prod,routes,added);
      if(r.comparison){
        assert.deepEqual(routes,r.comparison.routes,'Scope changed since staging');
        if(digest(before)!==r.comparison.baseline)
          console.warn('Production changed during build. Reviewing the fresh baseline.');
      }
      return before;
    },
    async stage(r) {
      verifyStage(r.stage);
      assert.equal(sourceHash(r.rollbackFolder),r.previousSource,'Rollback source drift');
      assert.equal(sourceHash(r.stage),r.sha256,'Staged source drift');
      await buildGate(r.stage,r.rollbackFolder);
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
function expectedPlan(file,expectedDigest,changes){
  assert(path.isAbsolute(file),'Expected absolute plan path');
  const plan=read(file);
  assert.equal(digest(plan),expectedDigest,'Expected plan changed during session');
  checkScope(changes,plan);
  return plan;
}
async function verifyPublished(routes,before,after,live,audit,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
  for(let attempt=1;;attempt++){
    const result=await audit(attempt);
    if(digest(result)===digest(after))return result;
    assert(routes && attempt<=2 && Object.keys(result).length===routes.length &&
      routes.every(p=>Object.hasOwn(result,p) && (digest(result[p])===digest(after[p]) ||
        (Object.keys(before[p]).length && digest(result[p])===digest(before[p])))) &&
      routes.some(p=>digest(result[p])!==digest(after[p])),
      'Live pages differ from candidate');
    console.warn('Previous production content still served. Rechecking alias and repeating live audit.');
    await wait(attempt*750);
    await live();
  }
}
async function gate(r,approval,ops,plan) {
  assert(idPattern.test(r.id) && urlPattern.test(r.url) && r.id!==r.previous,'Invalid receipt');
  const checkIdentity=async()=>{
    const [live,candidate]=await parallel(()=>ops.inspect(prod),()=>ops.inspect(r.id));
    assert.equal(ops.current().deployment,r.previous,'Stale release record');
    assert.equal(ops.project(),r.projectId,'Wrong linked project');
    assert.equal(ops.assetHash(r.stage),r.assetHash,'Inventory drift');
    identity(live,r.projectId,r.previous);
    identity(candidate,r.projectId,r.id,r.url);
  };
  const [,classification]=await parallel(
    ()=>timed('Initial deployment identities',checkIdentity),
    async()=>{
      await timed('Source, rollback and asset checks',()=>ops.stage(r));
      if(ops.localScope)return timed('Classify local changes',()=>ops.localScope(r));
    });
  const routes=ops.localScope?classification:await ops.scope?.(r);
  require('./release-scope.cjs').requireScope(routes);
  const mode='focused';
  console.log('Release verification',mode,routes);
  // Promotion rechecks both immutable page fingerprints and the production
  // baseline. The approved digest still binds the receipt, scope and exact diff.
  const baseline=timed('Production baseline',()=>routes&&ops.baseline?ops.baseline(r,routes):ops.pages(prod,routes));
  // Only a fresh, complete baseline matching the isolated build may narrow
  // outbound requests. Shared changes, new pages and drift keep all checks.
  const linkBaseline=async()=>{
    if(!routes || !r.comparison)return null;
    const prior=await baseline;
    return digest(prior)===r.comparison.baseline ? prior : null;
  };
  const candidate=async()=>routes && approval!==undefined
    ? ops.pages(r.url,routes)
    : await ops.audit(r.url,r.stage,routes,r.rollbackFolder,linkBaseline) || ops.pages(r.url,routes);
  const [after,before]=await parallel(
    ()=>timed('Candidate verification',candidate),
    ()=>baseline);
  if(routes){
    assert(routes.length>0 && new Set(routes).size===routes.length,'Invalid release routes');
    for(const snapshot of [before,after])
      assert.deepEqual(Object.keys(snapshot).sort(),[...routes].sort(),'Incomplete release scope');
  }
  const report={receipt:r,mode,routes,changes:diff(before,after),candidate:digest(after)};
  // The candidate browser has passed on both widths. Bind its complete HTML
  // (including scripts, styles and bundle URLs) to this exact approval.
  if(routes && require('./release-scope.cjs').isTextReceipt(r) && await linkBaseline() &&
     report.changes.some(c=>c.field==='copy') &&
     report.changes.every(c=>c.field==='copy'||c.field==='markup')){
    const proof=require('./release-pages.cjs').layoutProof(routes,after);
    if(proof)report.textLayout=proof;
  }
  if(report.textLayout)console.log('Text-only review: candidate layout bound to approval');
  const css=require('./release-scope.cjs').styleReview(r);
  if(css)report.stylesheet=css;
  const token=digest(report);
  await timed('Recheck identities before approval',checkIdentity);
  if(approval===undefined) return {report,token};
  assert.equal(approval,token,'Unapproved release differences. Review again.');
  checkScope(report.changes,plan);
  if(r.inputs)assert.equal(inputHash(r.changes),r.inputs,'Selected source changed during verification');
  await timed('Promote approved deployment',()=>ops.promote(r.id));
  const live=async()=>identity(await ops.inspect(prod),r.projectId,r.id,r.url);
  await timed('Check promoted alias',live);
  const stamp=ops.treeStamp?.(r);
  // Retry only complete pages matching the immediately preceding baseline.
  // Every attempt uses fresh production reads and repeats the entire live audit.
  const [published]=await parallel(
    ()=>verifyPublished(routes,before,after,live,attempt=>
      timed('Verify live website '+attempt,async()=>
        await ops.audit(prod,r.stage,routes,r.rollbackFolder,linkBaseline,report.textLayout) || await ops.pages(prod,routes))),
    ()=>timed('Final source and asset checks',()=>ops.stage(r)));
  assert.equal(digest(published),report.candidate,'Live pages differ from candidate');
  await timed('Final production identity',live);
  if(ops.treeStamp)assert.equal(ops.treeStamp(r),stamp,'Release tree changed during live verification');
  assert.equal(ops.current().deployment,r.previous,'Release record moved');
  return ops.record(r,token,{mode,routes,candidate:'passed',live:'passed',pages:Object.keys(after).length,
    assets:r.assetHash,pageHash:report.candidate});
}
// Advisory only. No review token, promotion lock, upload or approval is issued.
async function eligibility(r,ops){
  assert(idPattern.test(r.id)&&idPattern.test(r.previous)&&r.id!==r.previous&&urlPattern.test(r.url),'Invalid receipt');
  assert(r.inputs && r.changes?.length && r.comparison?.baseline,'Missing staged source evidence. Prepare a fresh candidate.');
  assert.deepEqual(r.tooling,overlay,'Release tooling changed');
  function local(){
    ops.checkRecord(r);
    const prior=ops.current();
    assert(prior.deployment===r.previous && prior.folder===r.rollbackFolder &&
      prior.sha256===r.previousSource && prior.assetHash===ops.assetHash(r.rollbackFolder),'Verified parent changed');
    assert.equal(ops.inputs(r.changes),r.inputs,'Selected source changed');
    assert.equal(ops.assetHash(r.stage),r.assetHash,'Candidate inventory changed');
    assert.equal(ops.project(),r.projectId,'Wrong linked project');
  }
  local();
  await ops.stage(r);
  const stamp=ops.treeStamp(r);
  const routes=ops.localScope(r);
  require('./release-scope.cjs').requireScope(routes);
  assert.deepEqual(routes,r.comparison.routes,'Affected scope changed');
  const [candidate]=await parallel(()=>ops.inspect(r.id),()=>ops.production(ops.current()));
  identity(candidate,r.projectId,r.id,r.url);
  const before=await ops.baseline(r,routes);
  assert.equal(digest(before),r.comparison.baseline,'Production page fingerprints changed');
  local();
  assert.equal(ops.treeStamp(r),stamp,'Source or rollback changed during recovery checks');
  return routes;
}
async function recovery(id){
  require('./release-workspace.cjs')();
  assert(idPattern.test(id),'Supply the exact staged ID');
  const file=path.join(parent,id+'.json'),r=read(file);
  assert.equal(r.id,id);
  assert(path.dirname(r.stage)===parent && /^candidate-[a-zA-Z0-9]+$/.test(path.basename(r.stage)),'Unexpected staged folder');
  const ops=operations(parent);
  return eligibility(r,{...ops,inputs:inputHash,production:productionRead,
    async stage(receipt){
      await ops.stage(receipt);
      const {inventoryFor,releaseAssets}=require('./check-release-assets.cjs');
      const expected=inventoryFor(receipt.stage),prior=read(path.join(receipt.rollbackFolder,'scripts/release-assets.json'));
      for(const key of releaseAssets(expected,prior)){
        const file=path.join(root,'public',key);
        assert(fs.lstatSync(file).isFile()&&sha(fs.readFileSync(file))===expected[key][1],'Changed local asset: '+key);
      }
    },
    checkRecord(){
      require('./check-build.cjs').verifyTools(root);
      assert(!fs.existsSync(path.join(parent,'promotion.lock')),'Promotion lock present. Inspect production.');
      for(const suffix of ['.verified.json','.next'])assert(!fs.existsSync(path.join(parent,id+suffix)),'Publication history exists. Inspect production.');
      assert.deepEqual(read(file),r,'Receipt changed');
      assert.deepEqual(current(),read(path.join(parent,r.previous+'.verified.json')),'Verified record mismatch');
    }});
}
async function suggest(id){
  const routes=await recovery(id);
  console.log('Eligible for fresh review only:',routes.join(', '));
  console.log('After confirming scope and intent: npm run release:review -- '+id+' --session');
}
async function main([action,id,approval,planPath,...extra]) {
  assert(idPattern.test(id) && !extra.length && ((action==='review' && approval===undefined && !planPath)
    || (action==='promote' && /^[a-f0-9]{64}$/.test(approval) && planPath)),'Expected review ID or promote ID APPROVED_DIGEST PLAN.json');
  const plan=planPath?read(planPath):undefined;
  const r=read(path.join(parent,id+'.json'));
  assert.equal(r.id,id);
  if(r.inputs)assert.equal(inputHash(r.changes),r.inputs,'Selected source changed since staging');
  const lock=path.join(parent,'promotion.lock');
  if(action==='promote') {
    if(r.planHash)assert.equal(digest(plan),r.planHash,'Original independent plan changed');
    const approved=read(path.join(parent,id+'.'+approval+'.review.json'));
    assert.equal(digest(approved),approval,'Missing approved report');
    if(process.env.SPEEDY_SESSION_PLAN){
      assert.equal(planPath,process.env.SPEEDY_SESSION_PLAN,'Unexpected approval plan');
      assert.deepEqual(plan,expectedPlan(planPath,process.env.SPEEDY_SESSION_PLAN_HASH,approved.changes));
    }
    write(lock,{id,time:new Date().toISOString()});
  }
  try {
    const result=await gate(r,approval,operations(parent),plan);
    if(action==='review') {
      const file=path.join(parent,id+'.'+result.token+'.review.json');
      if(!fs.existsSync(file)) write(file,result.report);
      assert.equal(digest(read(file)),result.token);
      console.log('Review exact changes before authorising promotion:',file);
      const expected=process.env.SPEEDY_SESSION_PLAN;
      if(expected){
        const plan=expectedPlan(expected,process.env.SPEEDY_SESSION_PLAN_HASH,result.report.changes);
        if(result.report.stylesheet)console.log('Review exact stylesheet changes',JSON.stringify(result.report.stylesheet));
        console.log('Matched independently prepared plan',JSON.stringify(plan));
        console.log('Reviewed scope',result.report.mode,result.report.routes,'Source',r.sha256);
        console.log('Only after inspecting the report, approve with',JSON.stringify({id,digest:result.token,plan:expected}));
      }else console.log(JSON.stringify(result,null,2));
    } else console.log('Verified record',path.join(parent,id+'.verified.json'),'| Previous deployment',r.previous);
    return id;
  } finally {
    if(action==='promote') fs.unlinkSync(lock);
  }
}
module.exports={prepareUpload,verifyPublished,gate,record,upload,uploaded,inspect,parallel,api,prepareComparison,expectedPlan,readBuild,eligibility,recovery,suggest,inputHash};
if(require.main===module){
  require('./release-workspace.cjs')();
  const [action,id,option]=process.argv.slice(2);
  if(action==='recover'&&process.argv.length===4){
    suggest(id).catch(e=>{console.error('Recovery blocked:',e.message);process.exitCode=1;});
  }else if(action==='review'&&option==='--session'&&process.argv.length===5){
    assert(idPattern.test(id),'Expected immutable deployment ID');
    const win=process.platform==='win32';
    const args=['exec','--yes','--package=playwright@1.63.0','--','node','scripts/release-session.cjs',id];
    execFileSync(win?'cmd.exe':'npm',win?['/d','/c','npm.cmd',...args]:args,{cwd:root,stdio:'inherit'});
  }else timingReport(action==='promote'?'promote':'review',()=>main(process.argv.slice(2)))
    .catch(e=>{console.error(e.message);process.exitCode=1;});
}
