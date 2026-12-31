// Reuse local offline test results only. Never substitute for buildGate,
// remote verification, approval, ownership checks or submission history.
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {root,sha}=require('./check-release-assets.cjs');
const {verifyTools,overlay,buildGate}=require('./check-build.cjs');
const folder=path.join(os.homedir(),'.speedy-move','test-proofs');
const suites={
  flow:['release-flow.test.cjs',54],
  assets:['release-assets.test.cjs',4],
  indexnow:['indexnow.test.mjs',8]
};
function fingerprint(group){
  const files=new Set(['package.json','package-lock.json','scripts/release-tests.cjs']);
  if(group==='flow'){
    for(const file of overlay)files.add(file);
    for(const file of ['scripts/inventory-lock.json','components/shared-sections.tsx'])files.add(file);
    // Capture the exact catalogues, components and guide fixtures this test reads.
    require('./check-order-recovery.cjs')(root,name=>{
      files.add(name);
      return fs.readFileSync(path.join(root,name),'utf8');
    });
  }else{
    const inputs=group==='assets'?
      ['check-build.cjs','check-release-assets.cjs','prepare-isolated-release.cjs','release-assets.json','release-assets.test.cjs','release-source.json']:
      ['indexnow.mjs','indexnow.test.mjs','indexnow-legacy.json','release-pages.cjs','release-scope.cjs','check-release-assets.cjs'];
    for(const file of inputs)files.add('scripts/'+file);
  }
  const hashes=[...files].sort().map(name=>[name,sha(fs.readFileSync(path.join(root,name)))]);
  const runtime=[root,process.platform,process.arch,process.versions,require('sharp').versions,
    require('next/package.json').version,sha(fs.readFileSync(require.resolve('next/dist/compiled/node-html-parser')))];
  return sha(JSON.stringify([group,suites[group],hashes,runtime]));
}
function localKey(){
  if(process.env.CI||process.env.VERCEL)return;
  try{
    fs.mkdirSync(folder,{recursive:true,mode:0o700});
    const file=path.join(folder,'local.key');
    if(!fs.existsSync(file))fs.writeFileSync(file,crypto.randomBytes(32),{flag:'wx',mode:0o600});
    const stat=fs.lstatSync(file);
    if(!stat.isFile()||stat.size!==32||(process.platform!=='win32'&&(stat.mode&0o077)))return;
    return fs.readFileSync(file);
  }catch{return;}
}
function signature(key,value){
  return crypto.createHmac('sha256',key).update(value).digest('hex');
}
function passed(output,count){
  for(const [label,n] of Object.entries({tests:count,pass:count,fail:0,cancelled:0,skipped:0,todo:0})){
    const lines=output.split(/\r?\n/).filter(line=>line.startsWith('# '+label+' '));
    assert.deepEqual(lines,['# '+label+' '+n],'Incomplete test run: '+label);
  }
}
function run(group){
  const [file,count]=suites[group];
  const output=execFileSync(process.execPath,['--test','--test-reporter=tap','scripts/'+file],
    {cwd:root,encoding:'utf8',windowsHide:true,stdio:['ignore','pipe','inherit'],maxBuffer:8*1024*1024});
  passed(output,count);
}
function ensure(groups=Object.keys(suites)){
  verifyTools(root);
  const key=localKey();
  for(const group of groups){
    assert(Object.hasOwn(suites,group));
    const id=fingerprint(group),file=path.join(folder,group+'.proof');
    const count=suites[group][1];
    let hit=false;
    if(key)try{hit=fs.readFileSync(file,'utf8')===signature(key,id);}catch{}
    if(hit){
      console.log(group,count,'previously passed, inputs unchanged');
      continue;
    }
    console.log(group,'running',count,'offline tests');
    try{run(group);}catch(error){
      if(error.stdout)console.error(error.stdout);
      throw error;
    }
    verifyTools(root);
    assert.equal(fingerprint(group),id,'Test inputs changed during execution');
    console.log(group,count,'passed');
    if(key){
      try{
        const temp=file+'.'+crypto.randomUUID();
        fs.writeFileSync(temp,signature(key,id),{flag:'wx',mode:0o600});
        fs.renameSync(temp,file);
      }catch(error){console.warn('Test proof unavailable, next run will retest',error.code);}
    }
  }
}
module.exports={ensure,passed,fingerprint};
if(require.main===module)buildGate().then(()=>ensure()).catch(error=>{console.error(error.message);process.exitCode=1;});
