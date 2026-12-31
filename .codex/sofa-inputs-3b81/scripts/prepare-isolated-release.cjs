const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {files,sha,check,root} = require('./check-release-assets.cjs');
const {overlay,buildGate,verifyTools} = require('./check-build.cjs');
const {timed,report}=require('./release-timing.cjs');
const parent = path.join(os.homedir(),'.speedy-move','releases');

// Never substitute the current working tree for the last promoted source.
function sourceHash(dir) {
  const names = files(dir).filter(n=>!n.startsWith('public/') && n!=='.vercel/project.json');
  return sha(JSON.stringify(names.map(n=>[n,sha(fs.readFileSync(path.join(dir,n)))])));
}

function current(dir=parent) {
  const file=path.join(dir,'current.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,'utf8')) : require('./release-source.json');
}

// Treat the split root layouts as one migration, never as a general deletion option.
function releaseFiles(baseFiles, selected) {
  const old = ['app/layout.tsx','app/page.tsx','app/not-found.tsx'];
  const layouts = ['app/site-layout.tsx','app/(home)/layout.tsx','app/(home)/page.tsx',
    'app/[...slug]/layout.tsx','app/[...slug]/not-found.tsx','app/gbp/layout.tsx'];
  const result = new Set([...baseFiles,...selected]);
  for (const name of selected) {
    if ([...old,...layouts].some(file=>file!==name && file.toLowerCase()===name.toLowerCase()))
      throw Error('Incorrect layout path case: '+name);
  }
  if (!layouts.some(name=>result.has(name))) return result;
  if (!layouts.every(name=>result.has(name)) || old.some(name=>selected.has(name)))
    throw Error('Incomplete or conflicting split root layouts');
  if (old.some(name=>result.has(name))) {
    if (!old.every(name=>result.has(name)) ||
        ![...layouts,'app/[...slug]/page.tsx','proxy.ts'].every(name=>selected.has(name)))
      throw Error('Select the complete root layout migration');
    for (const name of old) result.delete(name);
  }
  return result;
}

async function validateBase(base,lock) {
  // Validate the pinned production inventory before adding approved homepage assets.
  const additions = [];
  const oldManifest = path.join(base,'scripts/release-assets.json');
  if (fs.existsSync(oldManifest) && lock.assetHash && sha(fs.readFileSync(oldManifest))===lock.assetHash) {
    const previous = JSON.parse(fs.readFileSync(oldManifest,'utf8'));
    const expected = require('./release-assets.json');
    const approved = new Set(["furniture-disposal/power-recliner.webp","furniture-disposal/sofa-bed.webp","dm-serif-display-OFL.txt","dm-serif-display-italic.ttf","hkct-business-awards-2024.png","speedy-hero-tc-bold.woff2","swei-marker-OFL.txt"]);
    for (const name of Object.keys(expected)) {
      if (!Object.hasOwn(previous,name) && approved.has(name)) additions.push('public/'+name);
    }
    const retained = {...expected};
    for (const name of additions) delete retained[name.slice(7)];
    const photos=require('./release-scope.cjs').replacements(previous,expected);
    if(photos){
      // The approved same-path photos must already be in a fresh reviewed
      // copy. Never copy public files from the mutable working tree.
      const assert=require('node:assert/strict');
      assert(lock.folder && fs.realpathSync(base)!==fs.realpathSync(lock.folder),'Use a fresh photo release copy');
      assert.equal(sourceHash(lock.folder),lock.sha256,'Rollback source drift');
      assert.equal(sha(fs.readFileSync(path.join(lock.folder,'scripts/release-assets.json'))),lock.assetHash,'Rollback inventory drift');
      await require('./check-release-assets.cjs').validate(lock.folder,previous);
      await check(base);
      console.log('Reviewed same-path photo replacements',photos);
    }else{
      require('node:assert/strict').deepEqual(previous,retained,'Unapproved asset inventory transition');
      await require('./check-release-assets.cjs').validate(base,previous);
    }
  } else {
    await check(base);
  }
  return additions;
}

async function prepare(base,changes) {
  const lock=current();
  const additions=await timed('Validate base assets',()=>validateBase(base,lock));
  verifyTools(root);
  if (sourceHash(base)!==lock.sha256) throw Error('Base differs from '+lock.deployment);
  const project = '.vercel/project.json';
  if (!fs.readFileSync(path.join(base,project)).equals(fs.readFileSync(path.join(root,project))))
    throw Error('Unexpected Vercel project');
  for (const name of changes) {
    if (!/^(?:(?:app|components|lib|content|scripts)\/|(?:package(?:-lock)?\.json|next\.config\.ts|proxy\.ts|tsconfig\.json|postcss\.config\.mjs)$)/.test(name)
      || name.split('/').some(part=>!part || part.startsWith('.') || /[\\:]/.test(part))
      || !fs.lstatSync(path.join(root,name)).isFile()) throw Error('Invalid source selection: '+name);
  }
  const selected = new Set([...changes,...overlay,...additions]);
  const inventory = releaseFiles(files(base),selected);
  fs.mkdirSync(parent,{recursive:true});
  const stage = fs.mkdtempSync(path.join(parent,'candidate-'));
  for (const name of inventory) {
    const from = path.join(selected.has(name)?root:base,name);
    const to = path.join(stage,name);
    fs.mkdirSync(path.dirname(to),{recursive:true});
    fs.copyFileSync(from,to,fs.constants.COPYFILE_EXCL);
    if (!name.startsWith('public/') && !fs.readFileSync(from).equals(fs.readFileSync(to)))
      throw Error('Copy mismatch: '+name);
  }
  // 13G shares a stylesheet with an unpublished blog change. Only strip
  // that exact rule from this reviewed selection in the fresh copy.
  if (lock.sha256==='66f205e266571c172dcf4bb9701d39b1d3ea751b4c9a9696eb57d384874cac35' &&
      [...changes].sort().join(' ')==='app/globals.css content/bodies/12001.html content/bodies/12006.html content/bodies/12007.html content/bodies/12008.html content/bodies/3484.html content/bodies/5531.html content/bodies/6796.html content/bodies/9068.html content/bodies/9182.html content/bodies/9510.html content/bodies/9772.html content/bodies/zh-pricing.html content/pages.json') {
    const css=path.join(stage,'app/globals.css');
    const scoped=fs.readFileSync(css,'utf8').replace(".post-article :is(.blog-kicker, em):has(> time[datetime]),\n.post-article :is(.blog-kicker, em) > time[datetime] {\n  color: var(--text-link);\n}\n\n",'');
    if(sha(scoped)!=='3ae25acce647e762e62cbdd2e16ca3daf59be4165a85822f6739d77e3b7434c9') throw Error('13G CSS drift');
    fs.writeFileSync(css,scoped);
    if(require('./release-scope.cjs').scope({stage,rollbackFolder:base})?.length!==12)throw Error('13G scope drift');
  }
  await timed('Verify isolated package',()=>buildGate(stage));
  console.log('Isolated folder:',stage,'\nSelected source files:',changes,'\nSource SHA-256:',sourceHash(stage));
  return stage;
}

async function main(args) {
  const upload = args[0]==='--upload';
  if (upload) args.shift();
  if (!args.length || args[0].startsWith('-')) throw Error('Supply the verified production folder, followed by approved relative source paths');
  if (upload && args.length===1) throw Error('No selected changes for upload');
  const base = path.resolve(args.shift());
  if (args.length===1 && args[0]==='--assets-only') args.shift();
  const previous=current();
  const stage = await timed('Prepare package',()=>prepare(base,args));
  await timed('Offline regression evidence',()=>require('./release-tests.cjs').ensure());
  verifyTools(stage);
  if (!upload) return;
  return require('./release-flow.cjs').upload(stage,base,args,previous);
}
module.exports={sourceHash,prepare,current,parent,releaseFiles,main};
if(require.main===module && process.argv[2]==='--upload' && process.argv[3]==='--session'){
  verifyTools(root);
  const win=process.platform==='win32';
  const args=['exec','--yes','--package=playwright@1.63.0','--','node','scripts/release-session.cjs','--stage'];
  require('node:child_process').execFileSync(win?'cmd.exe':'npm',win?['/d','/c','npm.cmd',...args]:args,
    {cwd:root,stdio:'inherit',env:{...process.env,SPEEDY_SESSION_INPUT:JSON.stringify(process.argv.slice(4))}});
}else if(require.main===module) report(process.argv[2]==='--upload'?'stage':'prepare',()=>main(process.argv.slice(2)))
  .catch(e=>{console.error(e.message);process.exitCode=1;});
