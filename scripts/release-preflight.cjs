// Read-only, offline projection of the isolated source. No Next build, dev server,
// production requests or UI evidence. The hosted candidate still needs every gate.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {parse}=require('next/dist/compiled/node-html-parser');
const {prod,mediaKeys}=require('./release-pages.cjs');
const {requireScope,verifyPage,verifyHome,verifySitemapPaths}=require('./release-scope.cjs');
const {planLinks}=require('./check-release-origin.cjs');

function renderSource(dir){
  const React=require('react');
  const {prerender}=require('react-dom/static');
  const {transformSync}=require('next/dist/build/swc');
  const cache=new Map();
  let pathname;
  // Requests are sequential because the navigation hook represents the current page.
  // Fonts, CSS, Next image optimisation and live Google reviews belong to hosted checks.
  function load(name,from=dir){
    if(name==='next/navigation')return {...require('next/navigation'),usePathname:()=>pathname};
    if(name==='next/font/google')return {Inter:()=>({}),Playfair_Display:()=>({})};
    if(!name.startsWith('@/')&&!name.startsWith('.'))return require(name);
    const file=name.startsWith('@/')?path.resolve(dir,name.slice(2)):path.resolve(from,name);
    assert(file.startsWith(dir+path.sep),'Import outside isolated source: '+name);
    if(file===path.join(dir,'lib/review-isr'))return {loadPageReviews:async()=>null};
    if(file.endsWith('.json'))return JSON.parse(fs.readFileSync(file,'utf8'));
    if(file.endsWith('.css'))return new Proxy({__esModule:false},{get:(o,k)=>k==='__esModule'?false:k});
    if(file.endsWith('.webp')){
      assert(fs.statSync(file).isFile(),name);
      return {src:'/_next/static/media/'+path.basename(file)};
    }
    const filename=['.ts','.tsx','/index.ts','/index.tsx'].map(ext=>file+ext).find(f=>fs.existsSync(f));
    assert(filename,'Unresolved candidate import '+name);
    if(cache.has(filename))return cache.get(filename).exports;
    const mod={exports:{}};
    cache.set(filename,mod);
    const {code}=transformSync(fs.readFileSync(filename,'utf8'),{
      filename,jsc:{parser:{syntax:'typescript',tsx:filename.endsWith('.tsx')},
        target:'es2022',transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}
    });
    const run=require('node:vm').compileFunction(code,['exports','require','module','__filename','__dirname'],{filename});
    run(mod.exports,key=>load(key,path.dirname(filename)),mod,filename,path.dirname(filename));
    return mod.exports;
  }
  const layout=load('@/app/site-layout');
  const h=React.createElement;
  async function render(route){
    pathname=encodeURI(route);
    const page=load(route==='/'?'@/app/(home)/page':'@/app/[...slug]/page');
    const params=Promise.resolve({slug:route.split('/').filter(Boolean)});
    const meta=page.metadata||await page.generateMetadata({params});
    const url=v=>new URL(v,layout.metadata.metadataBase).href;
    const alt=meta.alternates;
    assert(alt?.canonical && decodeURI(url(alt.canonical))===prod+route,route+' canonical');
    const elements=[
      h('title',null,meta.title?.absolute||meta.title),
      h('meta',{name:'description',content:meta.description}),
      h('link',{rel:'canonical',href:url(alt.canonical)}),
      ...Object.entries(alt.languages||{}).map(([hrefLang,value])=>h('link',{hrefLang,rel:'alternate',href:url(value)}))
    ];
    if(meta.robots?.index===false||typeof meta.robots==='string')elements.push(h('meta',{name:'robots',content:typeof meta.robots==='string'?meta.robots:'noindex'}));
    for(const image of meta.openGraph?.images||[])elements.push(h('meta',{property:'og:image',content:url(image.url||image)}));
    const failures=[];
    const {prelude}=await prerender(h(layout.SiteLayout,{lang:route.startsWith('/zh/')?'zh-HK':'en-HK'},
      ...elements,h(page.default,{params})),{onError:e=>failures.push(e)});
    const html=await new Response(prelude).text();
    if(failures.length)throw failures[0];
    return html;
  }
  return {render,sitemap:load('@/app/sitemap').default};
}

function validate(route,html,catalogue,pairs,assets,dir){
  const doc=parse(html),partner=pairs[route];
  assert(catalogue.some(p=>p.path===route && p.template!=='category'),route+' unknown route');
  if(partner)assert(pairs[partner]===route && partner.startsWith('/zh/')!==route.startsWith('/zh/'),route+' reciprocal pair');
  if(route==='/'||route==='/zh/首頁/')verifyHome(doc,route);
  verifyPage(doc,route,partner,catalogue,dir);
  for(const key of mediaKeys(doc,prod,route)){
    if(key.startsWith('/api/gbp/photo/')||key.startsWith('_next/static/media/'))continue;
    assert(Object.hasOwn(assets,key),route+' unknown media '+key);
  }
  return doc;
}

async function documents(dir,routes){
  requireScope(routes);
  assert.equal(dir,process.cwd());
  const read=f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));
  const catalogue=read('content/pages.json'),pairs=read('content/language-pairs.json');
  const assets=read('scripts/release-assets.json');
  const {render,sitemap}=renderSource(dir);
  const urls=(await sitemap()).map(x=>x.url);
  const paths=urls.map(u=>{
    assert.equal(new URL(u).origin,prod);
    return decodeURI(new URL(u).pathname);
  });
  verifySitemapPaths(paths,catalogue);
  const docs=new Map([['/sitemap.xml',urls.map(u=>'<loc>'+u+'</loc>').join('')]]);
  const links=new Map(),ids=new Map();
  for(const route of routes){
    try{
      const html=await render(route);
      const doc=validate(route,html,catalogue,pairs,assets,dir);
      docs.set(route,html);
      links.set(route,doc.querySelectorAll('a[href]').map(a=>a.getAttribute('href')));
      ids.set(route,new Set(doc.querySelectorAll('[id]').map(a=>a.getAttribute('id'))));
    }catch(e){throw Error('Local preflight '+route+': '+e.message,{cause:e});}
  }
  planLinks(prod,links,null,new Set(paths),ids,assets);
  return docs;
}

// Run candidate code in a separate, read-only process without deployment credentials.
// A zero exit alone is insufficient: the checker must finish the whole scope.
function run(stage,routes){
  requireScope(routes);
  require('./check-inventories.cjs').checkInventories(__dirname);
  const env={NODE_ENV:'production',__NEXT_MANUAL_TRAILING_SLASH:'true',
    SPEEDY_RELEASE_ROOT:stage,SPEEDY_AUDIT_ROUTES:JSON.stringify(routes)};
  for(const key of ['SystemRoot','WINDIR','PATH','TEMP','TMP','HOME','USERPROFILE'])
    if(process.env[key])env[key]=process.env[key];
  const result=require('node:child_process').spawnSync(process.execPath,[
    '--permission','--allow-fs-read=*','--allow-addons',
    path.join(__dirname,'check-consistency.cjs'),'--pre-upload'
  ],{cwd:stage,env,encoding:'utf8',timeout:30000,windowsHide:true});
  if(result.error)throw result.error;
  const marker='Local preflight passed '+JSON.stringify(routes);
  if(result.status!==0 || !result.stdout.trimEnd().endsWith(marker)){
    const raw=result.stdout+result.stderr;
    const reason=result.stderr.match(/^Error: Local preflight (\/[^\r\n]*?\/?): \1 unknown media ([^\r\n]+)$/m);
    if(reason)
      throw Error(reason[1]+' references media outside the approved inventory: '+reason[2]+'\nCheck the file and its asset manifest entry.',{cause:Error(raw)});
    throw Error('Local pre-upload checks failed. No upload.\n'+raw);
  }
  // Drop only the completion marker already checked above. Keep audit output.
  const audit=result.stdout.trimEnd().slice(0,-marker.length).trimEnd();
  if(audit)console.log(audit);
}

module.exports={documents,validate,run};
