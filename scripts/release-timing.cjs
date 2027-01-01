const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {performance}=require('node:perf_hooks');
const {randomUUID}=require('node:crypto');

// Informational only. No URL, credentials, command output or approval input
// is stored. Nothing here contributes to a receipt or an approval digest.
let active;
function staged(id){
  if(active && /^dpl_[a-zA-Z0-9]+$/.test(id))active.deployment=id;
}
// Use differences within each clock. CLI overhead includes upload, polling and
// process startup. Events after READY (including saving the cache) are excluded.
function breakdown(info,events,elapsed){
  const {createdAt,ready}=info;
  if(!Number.isSafeInteger(createdAt)||!Number.isSafeInteger(ready)||ready<=createdAt||
    !Array.isArray(events))throw Error('Incomplete build evidence');
  const lines=events.filter(e=>Number.isSafeInteger(e?.created)&&e.created<=ready&&typeof e.text==='string')
    .sort((a,b)=>a.created-b.created);
  const at=re=>lines.find(e=>re.test(e.text))?.created;
  const span=(a,b)=>Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&b>=a?b-a:null;
  return {
    remoteMs:ready-createdAt,cliOverheadMs:span(ready-createdAt,elapsed),
    installMs:span(at(/Installing dependencies/),at(/up to date in|added \d+ packages/)),
    buildGateMs:span(at(/Running "node scripts\/check-build\.cjs && next build"/),
      at(/Verified \d+ (?:protected or changed )?public files/)),
    compileMs:span(at(/Creating an optimized production build/),at(/Compiled successfully/)),
    typeCheckMs:span(at(/Running TypeScript/),at(/Finished TypeScript/)),
    staticMs:span(at(/Generating static pages.*\(0\//),at(/Generating static pages.*\(\d+\/\d+\).* in /)),
    outputMs:span(at(/Deploying outputs/),ready),
    cacheRestored:at(/Restored build cache/)!==undefined?true:null
  };
}
async function diagnose(data,read){
  if(!read||!data.deployment||!(data.automatedMs>=data.targetMs))return;
  const upload=data.steps.find(s=>s.label==='Vercel upload and build'&&!s.failed);
  if(!upload)return;
  try{
    const {info,events}=await read(data.deployment);
    if(info.id!==data.deployment)throw Error('Mismatched diagnostic ID');
    const b=data.build=breakdown(info,events,upload.ms);
    console.log('Build timings (unavailable = ?)',Object.entries(b).filter(([key])=>key.endsWith('Ms'))
      .map(([key,ms])=>key.slice(0,-2)+' '+(ms===null?'?':seconds(ms))).join(' | '));
  }catch{
    data.build=null;
    console.warn('Build timings unavailable. Local timing evidence retained.');
  }
}
// Standalone diagnostics retain their normal output. Never filter warnings,
// errors, approval material or arbitrary stdout from a subprocess.
function detail(...args){
  if(!active)console.log(...args);
}
const seconds=ms=>(ms/1000).toFixed(2)+'s';
function summary(data){
  const session=data.action==='release-session';
  const time=session?'automated '+seconds(data.automatedMs)+' | approval wait '+seconds(data.approvalMs):seconds(data.elapsedMs);
  if(data.outcome!=='passed'){
    const step=data.failedStep||data.action;
    const started=label=>data.steps?.some(s=>s.label===label);
    const noUpload=data.action==='prepare'||((session||data.action==='stage')&&!started('Vercel upload and build'));
    const promotion=started('Promotion and live checks')||data.action==='promote';
    const status=promotion?'Publication unverified. Check the live alias before retrying':
      noUpload?'No upload attempted':data.action==='focused-ui'?'Browser audit incomplete':'No promotion. Check the candidate before retrying';
    return 'Stopped at '+step+' | '+time+' | '+status;
  }
  if(session){
    if(!data.published)return 'Review only. No promotion | '+time;
    return 'Publication verified | '+time+(data.underTarget?'':' | 60s target missed. Review the timing report');
  }
  const labels={prepare:'Local checks passed. No upload',stage:'Staged only. No promotion',
    review:'Review passed. No promotion',promote:'Publication verified','focused-ui':'Browser checks passed'};
  return (labels[data.action]||data.action+' passed')+' | '+time;
}
async function timed(label,work){
  const report=active;
  if(!report)return work();
  const start=performance.now();
  const step={label,offsetMs:Math.round(start-report.start)};
  report.steps.push(step);
  try{return await work();}
  catch(error){
    step.failed=true;
    if(!report.failures.has(error))report.failures.set(error,label);
    throw error;
  }
  finally{step.ms=Math.round(performance.now()-start);}
}
async function report(action,work,dir=path.join(os.homedir(),'.speedy-move','timings'),readBuild){
  const run={start:performance.now(),steps:[],failures:new Map()};
  const data={action,started:new Date().toISOString(),outcome:'failed',steps:run.steps};
  active=run;
  try{
    const result=await work();
    data.outcome='passed';
    if(typeof result==='string' && /^dpl_[a-zA-Z0-9]+$/.test(result))data.deployment=result;
    return result;
  }catch(error){
    data.failedStep=run.failures.get(error)||action;
    throw error;
  }finally{
    active=undefined;
    data.elapsedMs=Math.round(performance.now()-run.start);
    if(action==='release-session'){
      if(run.deployment)data.deployment=run.deployment;
      const waiting=run.steps.filter(s=>s.label==='Waiting for approval').reduce((t,s)=>t+s.ms,0);
      data.approvalMs=waiting;
      data.automatedMs=Math.max(0,data.elapsedMs-waiting);
      data.targetMs=60000;
      data.published=data.outcome==='passed'&&run.steps.some(s=>s.label==='Promotion and live checks'&&!s.failed);
      data.underTarget=data.published && data.automatedMs<data.targetMs;
    }
    console.log(summary(data));
    if(data.automatedMs>=data.targetMs){
      const steps=run.steps.filter(s=>s.label!=='Waiting for approval').sort((a,b)=>b.ms-a.ms);
      console.log('Longest steps (may overlap)',steps.slice(0,3).map(s=>s.label+' '+seconds(s.ms)).join(', '));
      await diagnose(data,readBuild);
    }
    try{
      fs.mkdirSync(dir,{recursive:true,mode:0o700});
      const file=path.join(dir,Date.now()+'-'+randomUUID()+'.json');
      fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n',{flag:'wx',mode:0o600});
      console.log('Timing report',file);
    }catch(error){console.warn('Could not save timing report:',error.code);}
  }
}
module.exports={timed,report,detail,summary,staged,breakdown,diagnose};
