// Read-only checks, always use the requested host for first-party resources.
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const {parse} = require('next/dist/compiled/node-html-parser');
const {sha} = require('./check-release-assets.cjs');
const assets = require('./release-assets.json');
const production = 'https://speedy-move.com';

async function audit(origin,stage=path.resolve(__dirname,'..'),routes=null){
  if (!/^https:\/\/(speedy-move\.com|speedy-move-[a-z0-9-]+\.vercel\.app)$/.test(origin)
      && !/^http:\/\/127\.0\.0\.1:\d{4,5}$/.test(origin))
    throw Error('Expected a Speedy Move HTTPS origin without a trailing slash');
  if(!routes)return auditPages(origin,stage,routes);
  // Independent read-only checks, both mandatory for a focused release.
  const run=(command,args,env)=>new Promise((resolve,reject)=>{
    const child=require('node:child_process').spawn(command,args,{
      cwd:path.resolve(__dirname,'..'),stdio:'inherit',env:{...process.env,...env}
    });
    child.on('error',reject);
    child.on('close',code=>code===0?resolve():reject(Error(command+' audit failed: '+code)));
  });
  const win=process.platform==='win32';
  const [result]=await Promise.all([
    auditPages(origin,stage,routes),
    run(process.execPath,[path.join(stage,'scripts/check-demolition-images.cjs'),origin],
      {NODE_PATH:path.resolve(__dirname,'../node_modules')}),
    run(win?'cmd.exe':'npm',win?['/d','/c','npm run check:consistency -- --affected-ui '+origin]:
      ['run','check:consistency','--','--affected-ui',origin],{SPEEDY_AUDIT_ROUTES:JSON.stringify(routes)})
  ]);
  return result;
}
async function auditPages(origin,stage,routes) {
  const {snapshot}=require('./release-pages.cjs');
  const {verifyPage,verifyHome}=require('./release-scope.cjs');
  // Use the reviewed workspace checker even when the isolated stage has no dependencies.
  // The allowlist above restricts the only variable argument passed to npm.
  if(!routes) execFileSync(process.platform==='win32'?'cmd.exe':'npm',
    process.platform==='win32'?['/d','/c','npm run check:consistency -- --release-ui '+origin]:
      ['run','check:consistency','--','--release-ui',origin],
    {cwd:path.resolve(__dirname,'..'),stdio:'inherit'});
  if(!routes)execFileSync(process.execPath,[path.join(stage,'scripts/check-demolition-images.cjs'),origin],{stdio:'inherit',env:{...process.env,NODE_PATH:path.resolve(__dirname,'../node_modules')}});
  async function get(p) {
    const response = await fetch(origin+p,{redirect:'manual',signal:AbortSignal.timeout(30000)});
    if(response.status!==200) throw Error(p+' HTTP '+response.status);
    return response;
  }
  const failures=[];
  async function pool(entries,work) {
    const queue=[...entries];
    await Promise.all(Array.from({length:routes?10:5},async()=>{
      while(queue.length) {
        const item=queue.pop();
        try {await work(item);} catch(e) {failures.push(item+' '+e.message);}
      }
    }));
  }
  const sitemap=parse(await (await get('/sitemap.xml')).text());
  const catalogue=require(path.join(stage,'content/pages.json'));
  const paths=new Set(catalogue.filter(p=>p.template!=='category').map(p=>p.path));
  const urls=sitemap.querySelectorAll('loc').map(el=>decodeURI(el.text));
  if(urls.length!==paths.size || [...paths].some(p=>!urls.includes(production+p)))
    throw Error('Sitemap does not match approved pages');
  const targets=new Map(), ids=new Map();
  const pairs=require(path.join(stage,'content/language-pairs.json'));
  const selected=routes||[...paths];
  const snapshots=new Map();
  const avatars=new Set();
  const required=new Set(Object.keys(assets).filter(n=>/^(google.*\.html|[^/]+\.txt)$/.test(n)));
  const collectIds=(p,doc)=>ids.set(p,new Set(doc.querySelectorAll('[id]').map(e=>e.getAttribute('id'))));
  await pool(new Set([...selected,'/','/zh/首頁/']),async p=>{
    if(!paths.has(p))throw Error('Page missing from sitemap');
    const html=await (await get(p)).text();
    const doc=parse(html);
    if(p==='/'||p==='/zh/首頁/')verifyHome(doc,p);
    if(routes && !routes.includes(p)){collectIds(p,doc);return;}
    snapshots.set(p,snapshot(html));
    if(routes){
      verifyPage(doc,p,pairs[p],catalogue);
      for(const node of doc.querySelectorAll('img,video,source,[style*="url"],meta[property="og:image"]')){
        const refs=['src','poster','content'].map(k=>node.getAttribute(k));
        for(const item of (node.getAttribute('srcset')||'').split(','))refs.push(item.trim().split(/\s+/)[0]);
        for(const m of (node.getAttribute('style')||'').matchAll(/url\(["']?([^"')]+)['"]?\)/g))refs.push(m[1]);
        for(const ref of refs.filter(Boolean)){
          const u=new URL(ref,production+p);
          if(![production,origin].includes(u.origin))continue;
          if(u.pathname==='/api/gbp/photo/'){avatars.add(u.pathname+u.search);continue;}
          const key=decodeURIComponent(u.searchParams.get('url')||u.pathname).slice(1);
          if(!Object.hasOwn(assets,key))throw Error('Unknown asset '+key);
          required.add(key);
        }
      }
    }
    if (!doc.querySelector('main') || decodeURI(doc.querySelector('link[rel=canonical]')?.getAttribute('href'))!==production+p)
      throw Error('missing main or incorrect canonical');
    collectIds(p,doc);
    for(const a of doc.querySelectorAll('a[href]')) {
      const u=new URL(a.getAttribute('href'),production+p);
      if (![origin,production].includes(u.origin)) continue;
      const key=decodeURI(u.pathname);
      if(!targets.has(key)) targets.set(key,new Set());
      if(u.hash) targets.get(key).add(decodeURIComponent(u.hash.slice(1)));
    }
  });
  if(routes)await pool([...targets.keys()].filter(k=>!ids.has(k)&&paths.has(k)),async key=>{
    const res=await get(key);
    if(targets.get(key).size)collectIds(key,parse(await res.text()));
    else await res.body?.cancel();
  });
  for (const [key,anchors] of targets) {
    if(Object.hasOwn(assets,key.slice(1)))required.add(key.slice(1));
    if (!paths.has(key) && !Object.hasOwn(assets,key.slice(1))) failures.push('unknown internal URL '+key);
    for(const id of anchors) if(!ids.get(key)?.has(id)) failures.push('missing target '+key+'#'+id);
  }
  await pool(avatars,async url=>{
    const response=await get(url);
    if(!response.headers.get('content-type')?.startsWith('image/'))throw Error('Invalid review image');
    await response.arrayBuffer();
  });
  const inventory=routes?[...required]:Object.keys(assets);
  await pool(inventory,async name=>{
    const response=await get('/'+name.split('/').map(encodeURIComponent).join('/'));
    const bytes=Buffer.from(await response.arrayBuffer());
    const [size,digest]=assets[name];
    if(bytes.length!==size || sha(bytes)!==digest) throw Error('unexpected file content');
    const mime=response.headers.get('content-type')||'';
    if (/\.(webp|png|jpe?g|svg|ico|gif|avif)$/i.test(name) && !mime.startsWith('image/')) throw Error(mime);
    if (/\.mp4$/i.test(name) && !mime.startsWith('video/')) throw Error(mime);
  });
  console.log(origin,selected.length,'pages,',targets.size,'internal paths,',inventory.length,'public assets,',failures.length,'failures');
  if(failures.length) throw Error(failures.slice(0,30).join('\n'));
  return Object.fromEntries([...selected].sort().map(p=>[p,snapshots.get(p)]));
}
module.exports={audit};
if(require.main===module) audit(process.argv[2]).catch(e=>{console.error(e.message);process.exitCode=1;});
