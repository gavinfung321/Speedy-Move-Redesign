// A local browser lifetime only. The two guarded commands run in independent
// processes, with the normal receipt, lock, plan and identity verification.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createRequire}=require('node:module');
const {spawn}=require('node:child_process');
const {randomBytes}=require('node:crypto');
const {root}=require('./check-release-assets.cjs');

async function withBrowser(work){
  const bin=process.env.PATH.split(path.delimiter).find(dir=>
    fs.existsSync(path.join(dir,process.platform==='win32'?'playwright.cmd':'playwright')));
  const pw=bin?createRequire(path.resolve(bin,'check.cjs'))('playwright'):require('playwright');
  const server=await pw.chromium.launchServer({host:'127.0.0.1',port:0,
    wsPath:'/release-'+randomBytes(32).toString('hex'),
    channel:process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':undefined)});
  try{return await work(server.wsEndpoint());}
  finally{await server.close();}
}
function approvalArgs(id,line){
  const input=JSON.parse(line);
  assert(input.id===id && typeof input.digest==='string' && /^[a-f0-9]{64}$/.test(input.digest) &&
    typeof input.plan==='string' && path.isAbsolute(input.plan),'Expected ID, approved digest and absolute plan path');
  return ['promote',id,input.digest,input.plan];
}
function command(args,endpoint){
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[path.join(root,'scripts/release-flow.cjs'),...args],{
      cwd:root,stdio:['ignore','inherit','inherit'],windowsHide:true,
      env:{...process.env,SPEEDY_RELEASE_BROWSER:endpoint}});
    child.once('error',reject);
    child.once('close',code=>code===0?resolve():reject(Error(args[0]+' failed')));
  });
}
async function session(id,run,approve){
  assert(/^dpl_[a-zA-Z0-9]+$/.test(id),'Expected immutable deployment ID');
  await run(['review',id]);
  const line=await approve();
  if(!line?.trim())return;
  await run(approvalArgs(id,line));
}
async function approval(){
  console.log('Review complete. Enter approved JSON with id, digest and absolute plan path, or press Enter to stop.');
  const input=require('node:readline').createInterface({input:process.stdin,terminal:false});
  const timeout=setTimeout(()=>input.close(),10*60*1000);
  try{for await(const line of input)return line;}
  finally{clearTimeout(timeout);input.close();}
}
// Keep the guarded stage, review and promotion independent. No report may
// approve itself. Empty input or an expired session always stops at review.
async function workflow(stage,browser,run,approve){
  const staging=Promise.resolve().then(stage);
  const results=await Promise.allSettled([staging,browser(async endpoint=>{
    const id=await staging;
    await session(id,args=>run(args,endpoint),approve);
  })]);
  for(const result of results)if(result.status==='rejected')throw result.reason;
  return results[0].value;
}
async function start(){
  if(process.argv[2]!=='--stage'){
    const id=process.argv[2];
    await require('./release-flow.cjs').recovery(id);
    return withBrowser(endpoint=>session(id,args=>command(args,endpoint),approval));
  }
  const paths=JSON.parse(process.env.SPEEDY_SESSION_INPUT);
  delete process.env.SPEEDY_SESSION_INPUT;
  delete process.env.SPEEDY_SESSION_PLAN;
  delete process.env.SPEEDY_SESSION_PLAN_HASH;
  if(paths[0]==='--plan'){
    const [,file]=paths.splice(0,2);
    assert(file && path.isAbsolute(file),'Provide an absolute path to the independent plan');
    const plan=JSON.parse(fs.readFileSync(file,'utf8'));
    assert(plan && typeof plan==='object' && !Array.isArray(plan) &&
      Object.entries(plan).every(([route,fields])=>route.startsWith('/') && Array.isArray(fields) &&
        fields.every(field=>typeof field==='string')),'Invalid expected changes');
    process.env.SPEEDY_SESSION_PLAN=file;
    process.env.SPEEDY_SESSION_PLAN_HASH=require('./release-pages.cjs').digest(plan);
  }
  assert(Array.isArray(paths)&&paths.length>=2&&paths.every(p=>typeof p==='string'&&p.length),'Missing base or approved changes');
  const {report,timed,staged}=require('./release-timing.cjs');
  const {main}=require('./prepare-isolated-release.cjs');
  const {readBuild,suggest}=require('./release-flow.cjs');
  let candidate,promotionStarted=false;
  try{
    return await report('release-session',()=>workflow(
      async()=>{
        candidate=await timed('Stage isolated build',()=>main(['--upload',...paths]));
        staged(candidate);
        return candidate;
      },withBrowser,
      async(args,endpoint)=>{
        if(args[0]==='promote')promotionStarted=true;
        await timed(args[0]==='review'?'Review command':'Promotion and live checks',()=>command(args,endpoint));
      },
      ()=>timed('Waiting for approval',approval)),undefined,readBuild);
  }finally{
    if(candidate&&!promotionStarted){
      console.log('Staged ID',candidate);
      try{await suggest(candidate);}
      catch(error){console.warn('Recovery blocked:',error.message);}
    }
  }
}
module.exports={withBrowser,session,workflow};
if(require.main===module){
  require('./release-workspace.cjs')();
  require('./check-build.cjs').verifyTools(root);
  start().catch(error=>{console.error(error.message);process.exitCode=1;});
}
