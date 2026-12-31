const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {performance}=require('node:perf_hooks');
const {randomUUID}=require('node:crypto');

// Informational only. No URL, credentials, command output or approval input
// is stored. Nothing here contributes to a receipt or an approval digest.
let active;
async function timed(label,work){
  const report=active;
  if(!report)return work();
  const start=performance.now();
  const step={label,offsetMs:Math.round(start-report.start)};
  report.steps.push(step);
  try{return await work();}
  catch(error){step.failed=true;throw error;}
  finally{step.ms=Math.round(performance.now()-start);}
}
async function report(action,work,dir=path.join(os.homedir(),'.speedy-move','timings')){
  const run={start:performance.now(),steps:[]};
  const data={action,started:new Date().toISOString(),outcome:'failed',steps:run.steps};
  active=run;
  try{
    const result=await work();
    data.outcome='passed';
    if(typeof result==='string' && /^dpl_[a-zA-Z0-9]+$/.test(result))data.deployment=result;
    return result;
  }finally{
    active=undefined;
    data.elapsedMs=Math.round(performance.now()-run.start);
    if(action==='release-session'){
      const waiting=run.steps.filter(s=>s.label==='Waiting for approval').reduce((t,s)=>t+s.ms,0);
      data.automatedMs=Math.max(0,data.elapsedMs-waiting);
      data.targetMs=60000;
      data.published=data.outcome==='passed'&&run.steps.some(s=>s.label==='Promotion and live checks'&&!s.failed);
      data.underTarget=data.published && data.automatedMs<data.targetMs;
      console.log('Automated processing',data.automatedMs+'ms','Approval wait',waiting+'ms',
        !data.published?'No verified publication':data.underTarget?'Under one minute':'Over routine target. Review the slowest steps.');
    }
    console.log('Release timing',action,data.outcome,data.elapsedMs+'ms (parallel steps overlap)');
    for(const step of run.steps)console.log(' ',step.label,step.ms+'ms',step.failed?'failed':'');
    try{
      fs.mkdirSync(dir,{recursive:true,mode:0o700});
      const file=path.join(dir,Date.now()+'-'+randomUUID()+'.json');
      fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n',{flag:'wx',mode:0o600});
      console.log('Timing report',file);
    }catch(error){console.warn('Could not save timing report:',error.code);}
  }
}
module.exports={timed,report};
