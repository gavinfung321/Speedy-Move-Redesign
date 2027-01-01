// Development only. No staging in the primary index, commits, merging or publishing.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const home=path.join(os.homedir(),'Speedy-Worktrees');
const git=(dir,...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8',windowsHide:true,maxBuffer:16*1024*1024});
const names=(dir,...args)=>git(dir,'ls-files','-z',...args).split('\0').filter(Boolean);
const head=dir=>git(dir,'rev-parse','HEAD').trim();
function safe(name){
  return !/^(?:\.env|\.vercel\/|\.cursor\/mcp\.json|node_modules\/|\.next\/)|(?:^|\/)(?:\.git|\.\.)(?:\/|$)|[:\\]|^\/|\.(?:key|pem|pfx)$/i.test(name);
}
function hash(dir,name){
  const file=path.join(dir,name),stat=fs.lstatSync(file,{throwIfNoEntry:false});
  if(!stat)return null;
  assert(stat.isFile() && fs.realpathSync(file).startsWith(fs.realpathSync(dir)+path.sep),'Unexpected link: '+name);
  return createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
function manifest(dir){return path.join(git(dir,'rev-parse','--absolute-git-dir').trim(),'speedy-baseline.json');}
// Copy only the public review entry, with its original age. Never copy the
// rest of the development cache or any account configuration.
function reviews(dir){
  const cache='.next/dev/cache/fetch-cache',src=path.join(root,cache);
  const target=path.join(dir,cache),tag='speedy-public-reviews-v1';
  const exact=(value,keys)=>Object.keys(value).sort().join(',')===keys;
  let count=0;
  for(const name of fs.existsSync(src)?fs.readdirSync(src):[]){
    if(!/^[a-f0-9]{64}$/.test(name))continue;
    const file=path.join(src,name);
    let row,snapshot;
    try{
      row=JSON.parse(fs.readFileSync(file,'utf8'));
      if(row.kind!=='FETCH'||row.revalidate!==3600||JSON.stringify(row.tags)!==JSON.stringify([tag]))continue;
      snapshot=JSON.parse(row.data.body);
      if(!exact(snapshot,'data,saved')||!Number.isFinite(snapshot.saved)||snapshot.saved>Date.now()||
        Date.now()-snapshot.saved>=28*86400000||!exact(snapshot.data,'averageRating,reviews,totalReviewCount')||
        !snapshot.data.reviews.every(item=>exact(item,'name,photo,stars,text,when')))continue;
    }catch{continue;}
    fs.mkdirSync(target,{recursive:true});
    assert(fs.realpathSync(target).startsWith(fs.realpathSync(dir)+path.sep));
    const dest=path.join(target,name);
    if(fs.existsSync(dest))continue;
    const {atime,mtime}=fs.statSync(file);
    fs.writeFileSync(dest,JSON.stringify({kind:'FETCH',revalidate:3600,tags:[tag],
      data:{body:JSON.stringify(snapshot),headers:{},status:200,url:''}}),{flag:'wx'});
    fs.utimesSync(dest,atime,mtime);
    count++;
  }
  console.log('Public review cache entries added:',count);
}
function create(dir,name,extras){
  assert(!fs.existsSync(dir),'Worktree already exists');
  assert(!git(root,'ls-files','-u'),'Resolve Git conflicts first');
  require('./check-build.cjs').verifyTools(root);
  const revision=head(root),tracked=names(root,'--cached');
  assert(tracked.every(safe),'Tracked local configuration or unsafe path');
  const untracked=new Set(names(root,'--others','--exclude-standard'));
  const required=['scripts/worktree.cjs','notes/development-worktrees.md',
    ...require('./check-build.cjs').overlay,...[...untracked].filter(n=>/^app\/services\/[a-z0-9-]+\.css$/.test(n))];
  for(const file of extras)assert(safe(file)&&untracked.has(file)&&/^(app|lib|components|content|notes|public|scripts)\//.test(file),'Invalid additional source: '+file);
  const list=[...new Set([...tracked,...required.filter(n=>untracked.has(n)),...extras])];
  fs.mkdirSync(home,{recursive:true});
  git(root,'worktree','add','--no-checkout','--no-track','-b','dev/'+name,dir,revision);
  // Populate the linked index with HEAD, then copy the actual working bytes.
  // Local edits remain unstaged. Never temporarily stash or replace main files.
  git(dir,'read-tree','HEAD');
  const files=Object.create(null);
  for(const n of list){
    files[n]=hash(root,n);
    if(files[n]===null)continue;
    const target=path.join(dir,n);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.copyFileSync(path.join(root,n),target,fs.constants.COPYFILE_EXCL);
    assert.equal(hash(dir,n),files[n],'Copy mismatch: '+n);
  }
  for(const n of list)assert.equal(hash(root,n),files[n],'Changed during copy: '+n);
  assert.equal(head(root),revision,'Primary HEAD changed during copy');
  fs.writeFileSync(manifest(dir),JSON.stringify({root,revision,files}),{flag:'wx',mode:0o600});
  reviews(dir);
  console.log('Development checkout ready:',dir,'\nBranch: dev/'+name,'\nOnly selected untracked sources included. Install dependencies separately.');
}
function changes(dir){
  const baseline=JSON.parse(fs.readFileSync(manifest(dir),'utf8'));
  assert.equal(baseline.root,root);
  assert.equal(git(dir,'branch','--show-current').trim(),'dev/'+path.basename(dir));
  const all=new Set([...Object.keys(baseline.files),...names(dir,'--cached','--others','--exclude-standard')]);
  const result=[];
  for(const name of all){
    if(!safe(name))continue;
    const original=Object.hasOwn(baseline.files,name)?baseline.files[name]:null;
    const current=hash(dir,name);
    if(original===current)continue;
    const primary=hash(root,name);
    result.push({name,status:primary===current?'already matches':primary!==original?'CONFLICT':current===null?'deleted':original===null?'new':'edited'});
  }
  return result;
}
function main([action,name,...extras]){
  require('./release-workspace.cjs')();
  assert(!['GIT_DIR','GIT_INDEX_FILE','GIT_WORK_TREE','GIT_COMMON_DIR'].some(key=>process.env[key]),'Use a normal Git environment');
  assert(/^[a-z][a-z0-9-]{0,39}$/.test(name||''),'Use a short lowercase task name');
  const dir=path.join(home,name);
  if(action==='create')return create(dir,name,extras);
  assert(['status','reviews'].includes(action)&&!extras.length,'Expected create NAME [additional files...], reviews NAME or status NAME');
  assert(fs.lstatSync(path.join(dir,'.git')).isFile(),'Not a linked worktree');
  if(action==='reviews'){
    assert.equal(JSON.parse(fs.readFileSync(manifest(dir),'utf8')).root,root);
    return reviews(dir);
  }
  const rows=changes(dir);
  for(const row of rows)console.log(row.status,row.name);
  if(!rows.length)console.log('No task changes since creation.');
  if(rows.some(row=>row.status==='CONFLICT'))process.exitCode=2;
}
if(require.main===module)try{main(process.argv.slice(2));}catch(error){console.error(error.message);process.exitCode=1;}
