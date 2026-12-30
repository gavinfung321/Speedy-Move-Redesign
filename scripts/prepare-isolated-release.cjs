const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {files,sha,check,root} = require('./check-release-assets.cjs');
const {overlay,buildGate,verifyTools} = require('./check-build.cjs');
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

async function prepare(base,changes) {
  const lock = current();
  // Validate the pinned production inventory before adding approved homepage assets.
  const additions = [];
  const oldManifest = path.join(base,'scripts/release-assets.json');
  if (fs.existsSync(oldManifest) && lock.assetHash && sha(fs.readFileSync(oldManifest))===lock.assetHash) {
    const previous = JSON.parse(fs.readFileSync(oldManifest,'utf8'));
    const expected = require('./release-assets.json');
    const approved = new Set(["dm-serif-display-OFL.txt","dm-serif-display-italic.ttf","hkct-business-awards-2024.png","speedy-hero-tc-bold.woff2","swei-marker-OFL.txt"]);
    for (const name of Object.keys(expected)) {
      if (!Object.hasOwn(previous,name) && approved.has(name)) additions.push('public/'+name);
    }
    const retained = {...expected};
    for (const name of additions) delete retained[name.slice(7)];
    require('node:assert/strict').deepEqual(previous,retained,'Unapproved asset inventory transition');
    await require('./check-release-assets.cjs').validate(base,previous);
  } else {
    await check(base);
  }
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
  await buildGate(stage);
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
  const stage = await prepare(base,args);
  if (!upload) return;
  await require('./release-flow.cjs').upload(stage,base,args,previous);
}
module.exports={sourceHash,prepare,current,parent,releaseFiles};
if(require.main===module) main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1;});
