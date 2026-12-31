// Read-only checks, always use the requested host for first-party resources.
const {timed}=require('./release-timing.cjs');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const {parse} = require('next/dist/compiled/node-html-parser');
const {sha} = require('./check-release-assets.cjs');
const assets = require('./release-assets.json');
const production = 'https://speedy-move.com';

// Compare within each page. Existing anchors on an audited destination must
// still resolve, even if the incoming link has not changed.
function planLinks(origin,links,baseline,paths,ids){
  const {previousHrefs}=require('./release-pages.cjs');
  const targets=new Map(),requests=new Set();
  for(const [p,hrefs] of links){
    const unchanged=previousHrefs(baseline?.[p]);
    for(const href of hrefs){
      const u=new URL(href,production+p);
      if(![origin,production].includes(u.origin))continue;
      const key=decodeURI(u.pathname);
      if(!paths.has(key)&&!Object.hasOwn(assets,key.slice(1)))throw Error('unknown internal URL '+key);
      const anchor=u.hash?decodeURIComponent(u.hash.slice(1)):null;
      if(ids.has(key)&&anchor&&!ids.get(key).has(anchor))throw Error('missing target '+key+'#'+anchor);
      if(unchanged(href))continue;
      const request=key+u.search;
      if(!targets.has(request))targets.set(request,new Set());
      if(anchor)targets.get(request).add(anchor);
      if(paths.has(key)&&(!ids.has(key)||u.search))requests.add(request);
    }
  }
  return {targets,requests};
}
function matchesLayout(origin,proof,routes,snapshots){
  return origin===production && !!proof &&
    proof===require('./release-pages.cjs').layoutProof(routes,snapshots);
}
async function audit(origin,stage=path.resolve(__dirname,'..'),routes=null,rollback=null,linkBaseline,textLayout){
  if (!/^https:\/\/(speedy-move\.com|speedy-move-[a-z0-9-]+\.vercel\.app)$/.test(origin)
      && !/^http:\/\/127\.0\.0\.1:\d{4,5}$/.test(origin))
    throw Error('Expected a Speedy Move HTTPS origin without a trailing slash');
  if(!routes)return auditPages(origin,stage,routes);
  // Independent read-only checks, both mandatory for a focused release.
  let deliver;
  const input=new Promise(resolve=>{deliver=resolve;});
  const run=(command,args,env)=>new Promise((resolve,reject)=>{
    const child=require('node:child_process').spawn(command,args,{
      cwd:path.resolve(__dirname,'..'),stdio:['pipe','inherit','inherit'],env:{...process.env,...env,SPEEDY_AUDIT_PIPE:'1'}
    });
    let pipeError;
    child.stdin.on('error',error=>{pipeError=error;});
    input.then(data=>child.stdin.end(data));
    child.on('error',reject);
    child.on('close',code=>{
      if(pipeError)reject(pipeError);
      else if(code!==0)reject(Error(command+' audit failed: '+code));
      else resolve();
    });
  });
  const win=process.platform==='win32';
  const direct=!!process.env.SPEEDY_RELEASE_BROWSER;
  const args=direct?[path.join(__dirname,'check-consistency.cjs'),'--affected-ui',origin]:
    win?['/d','/c','npm run check:consistency -- --affected-ui '+origin]:
      ['run','check:consistency','--','--affected-ui',origin];
  const results=await Promise.allSettled([
    timed('HTML, links and media',()=>auditPages(origin,stage,routes,rollback,deliver,linkBaseline,textLayout)).finally(()=>deliver('')),
    timed('Headings and browser',()=>run(direct?process.execPath:win?'cmd.exe':'npm',args,
      {SPEEDY_AUDIT_ROUTES:JSON.stringify(routes),SPEEDY_RELEASE_ROOT:path.resolve(stage),
       SPEEDY_WAIT_LAYOUT:textLayout?'1':'0'}))
  ]);
  for(const r of results)if(r.status==='rejected')throw r.reason;
  return results[0].value;
}
async function auditPages(origin,stage,routes,rollback,deliver,linkBaseline,textLayout) {
  const {snapshot}=require('./release-pages.cjs');
  const {verifyPage,verifyHome}=require('./release-scope.cjs');
  // Use the reviewed workspace checker even when the isolated stage has no dependencies.
  // The allowlist above restricts the only variable argument passed to npm.
  if(!routes) execFileSync(process.platform==='win32'?'cmd.exe':'npm',
    process.platform==='win32'?['/d','/c','npm run check:consistency -- --release-ui '+origin]:
      ['run','check:consistency','--','--release-ui',origin],
    {cwd:path.resolve(__dirname,'..'),stdio:'inherit',env:{...process.env,SPEEDY_RELEASE_ROOT:path.resolve(stage)}});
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
  const xml=await timed('Sitemap',async()=> (await get('/sitemap.xml')).text());
  const sitemap=parse(xml);
  const documents=new Map([['/sitemap.xml',xml]]);
  const catalogue=require(path.join(stage,'content/pages.json'));
  const paths=new Set(catalogue.filter(p=>p.template!=='category').map(p=>p.path));
  const urls=sitemap.querySelectorAll('loc').map(el=>decodeURI(el.text));
  if(urls.length!==paths.size || [...paths].some(p=>!urls.includes(production+p)))
    throw Error('Sitemap does not match approved pages');
  const links=new Map(), ids=new Map();
  const pairs=require(path.join(stage,'content/language-pairs.json'));
  const selected=routes||[...paths];
  const snapshots=new Map();
  const avatars=new Set();
  const required=new Set(Object.keys(assets).filter(n=>/^(google.*\.html|[^/]+\.txt)$/.test(n)));
  if(routes && rollback){
    const previous=JSON.parse(require('node:fs').readFileSync(path.join(rollback,'scripts/release-assets.json')));
    for(const key of Object.keys(assets))
      if(JSON.stringify(previous[key])!==JSON.stringify(assets[key]))required.add(key);
  }
  const collectIds=(p,doc)=>ids.set(p,new Set(doc.querySelectorAll('[id]').map(e=>e.getAttribute('id'))));
  await timed('Page HTML and SEO',()=>pool(new Set([...selected,'/','/zh/首頁/']),async p=>{
    if(!paths.has(p))throw Error('Page missing from sitemap');
    const html=await (await get(p)).text();
    if(deliver && routes.includes(p))documents.set(p,html);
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
    const hrefs=doc.querySelectorAll('a[href]').map(a=>a.getAttribute('href'));
    links.set(p,hrefs);
    // Asset byte checks apply even when the link itself is unchanged.
    for(const href of hrefs){
      const u=new URL(href,production+p);
      const name=decodeURI(u.pathname).slice(1);
      if([origin,production].includes(u.origin)&&Object.hasOwn(assets,name))required.add(name);
    }
  }));
  if(deliver){
    const reuse=!failures.length && matchesLayout(origin,textLayout,routes,Object.fromEntries(snapshots));
    if(textLayout)console.log(reuse?'Exact candidate HTML, reuse layout checks':'HTML differs, repeat browser checks');
    deliver(JSON.stringify({origin,documents:[...documents],reuse}));
  }
  const baseline=routes&&linkBaseline?await linkBaseline():null;
  const {targets,requests}=planLinks(origin,links,baseline,paths,ids);
  console.log('Internal link mode',baseline?'changed':'all','additional destination requests',requests.size);
  const inventory=routes?[...required]:Object.keys(assets);
  await Promise.all([
    timed('Internal destinations',async()=>{
    await pool(requests,async key=>{
      const res=await get(key);
      if(targets.get(key).size)collectIds(key,parse(await res.text()));
      else await res.body?.cancel();
    });
    for (const [key,anchors] of targets) {
      for(const id of anchors) if(!ids.get(key)?.has(id)) failures.push('missing target '+key+'#'+id);
    }
    }),
    timed('Review photos',()=>pool(avatars,async url=>{
      const response=await get(url);
      if(!response.headers.get('content-type')?.startsWith('image/'))throw Error('Invalid review image');
      await response.arrayBuffer();
    })),
    timed('Public asset bytes',()=>pool(inventory,async name=>{
      const response=await get('/'+name.split('/').map(encodeURIComponent).join('/'));
      const bytes=Buffer.from(await response.arrayBuffer());
      const [size,digest]=assets[name];
      if(bytes.length!==size || sha(bytes)!==digest) throw Error('unexpected file content');
      const mime=response.headers.get('content-type')||'';
      if (/\.(webp|png|jpe?g|svg|ico|gif|avif)$/i.test(name) && !mime.startsWith('image/')) throw Error(mime);
      if (/\.mp4$/i.test(name) && !mime.startsWith('video/')) throw Error(mime);
  }))]);
  console.log(origin,selected.length,'pages,',targets.size,'internal paths,',inventory.length,'public assets,',failures.length,'failures');
  if(failures.length) throw Error(failures.slice(0,30).join('\n'));
  return Object.fromEntries([...selected].sort().map(p=>[p,snapshots.get(p)]));
}
module.exports={audit,planLinks,matchesLayout};
if(require.main===module) audit(process.argv[2]).catch(e=>{console.error(e.message);process.exitCode=1;});
