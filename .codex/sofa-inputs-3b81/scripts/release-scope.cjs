const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {files}=require('./check-release-assets.cjs');
const {overlay}=require('./check-build.cjs');
const {digest,prod}=require('./release-pages.cjs');

// Resolve actual content owners from the unchanged release catalogues.
const junk=['/junk-removal/','/zh/清理垃圾/'];
const home='/';
const unpaired=new Set(['legal','article']);
// Compare the sitemap document only. This never fetches any listed page.
function verifySitemapPaths(paths,catalogue){
  const active=catalogue.filter(p=>p.template!=='category').map(p=>p.path);
  const expected=new Set(active),actual=new Set(paths);
  assert(expected.size && expected.size===active.length,'Empty or duplicate active catalogue');
  assert.equal(actual.size,paths.length,'Duplicate sitemap URL');
  assert.deepEqual(actual,expected,'Sitemap paths differ from active catalogue');
}
function classify(changes,dir=path.resolve(__dirname,'..')){
  if(!changes.length)return null;
  const load=name=>JSON.parse(fs.readFileSync(path.join(dir,'content',name+'.json')));
  const index=load('body-index'),pairs=load('language-pairs');
  const pages=load('pages').filter(p=>p.template!=='category');
  const catalogue=new Map(pages.map(page=>[page.path,page]));
  if(catalogue.size!==pages.length)return null;
  const owners=new Map(),counts=new Map();
  // app/(home)/page.tsx reads this body directly.
  const rootId='4993';
  if(index[home] && index[home].id!==rootId)return null;
  for(const {id} of Object.values({...index,'/':{id:rootId}}))counts.set(id,(counts.get(id)||0)+1);
  for(const page of pages){
    const route=page.path,other=pairs[route],partner=catalogue.get(other);
    if(!['homepage','company','core-service','item-service','moving','demolition','location','legal','article'].includes(page.template))return null;
    if(other){
      if(!partner||pairs[other]!==route||partner.language===page.language)return null;
    }else if(!unpaired.has(page.template))return null;
    const id=route===home?rootId:index[route]?.id;
    if(typeof id!=='string'||!/^[a-z0-9-]+$/.test(id)||counts.get(id)!==1)return null;
    owners.set('content/bodies/'+id+'.html',route);
  }
  const selected=new Set();
  for(const name of changes){
    let owner=owners.get(name);
    if(/^content\/sections\/(how-it-works-junk|junk-(faq|pricing|guides|service-areas|after-collection|items|home-comparison))(-zh)?\.html$/.test(name))
      owner=junk[0];
    if(/^content\/sections\/appliance-steps(-zh)?\.html$/.test(name))owner='/appliance-removal/';
    if(/^content\/sections\/how-it-works-home(-zh)?\.html$/.test(name))owner=home;
    if(!owner||!catalogue.has(owner))return null;
    selected.add(owner);
    if(pairs[owner])selected.add(pairs[owner]);
  }
  return selected.size===pages.length?null:[...selected].sort();
}

// Only the two literal headings and plain text after each minimum price
// are private to the homepage branch. Any markup or code change stays full.
function pricingSkeleton(source){
  const start=source.indexOf('if (name === "homepage-pricing" || name === "homepage-pricing-zh") {');
  const end=source.indexOf('<div className="split-photo">',start);
  if(start<0||end<0)return null;
  let count=0;
  const fragment=source.slice(start,end)
    .replace(/<h2>\{zh \? "[^"\\\r\n]+" : "[^"\\\r\n]+"\}<\/h2>/,()=>{count++;return '<h2/>';})
    .replace(/<\/strong>[^<>{}\r\n]+<\/p>/g,()=>{count++;return '</strong></p>';});
  return count===3?source.slice(0,start)+fragment+source.slice(end):null;
}
// Only values of existing visual declarations may change. Preserve exact
// selectors, nesting, at-rules, order and every other byte in the stylesheet.
function componentStyles(before,after){
  const selectors=new Map([
    ['main article details:is([name="faq"], [name="guide-faq"], .service-faq > details, [data-shared="faq"] > details):not(.clearance-info) > summary','faq'],
    ...['',' .blog-card',' .blog-card::after'].map(s=>[':is(article.service-page, article.home-page) .blog-grid'+s,'guides']),
    ...['.service-page .furniture-tiles','.furniture-tiles .item-card span','.furniture-tiles .item-card img',
      '.furniture-tiles .item-card:last-child','.furniture-tiles .item-card:focus-visible'].map(s=>[s,'tiles'])
  ]);
  function mask(source){
    const values=[],parts=[];
    let start=0;
    require('postcss').parse(source).walkDecls(d=>{
      const kind=selectors.get(d.parent.selector);
      if(!kind||!/^(?:min-height|padding-block|line-height|padding-bottom|margin-bottom|box-shadow|border|gap|margin-top|max-width|grid-template-columns|height|width|outline-offset)$/.test(d.prop))return;
      for(let p=d.parent.parent;p.type!=='root';p=p.parent)
        if(p.type!=='atrule'||p.name!=='media')return;
      const value=d.value.replaceAll('var(--line)','black');
      if(!/^[a-zA-Z0-9 .,%()#/-]+$/.test(value)||/url|image|attr|var\(|expression/i.test(value))return;
      const offset=d.source.start.offset+d.prop.length+d.raws.between.length;
      if(source.slice(offset,offset+d.value.length)!==d.value)return;
      parts.push(source.slice(start,offset));
      values.push([kind,d.value]);
      start=offset+d.value.length;
    });
    return {parts:[...parts,source.slice(start)],values};
  }
  try{
    const a=mask(before),b=mask(after);
    if(JSON.stringify(a.parts)!==JSON.stringify(b.parts))return null;
    const kinds=new Set();
    a.values.forEach(([kind,v],i)=>{if(v!==b.values[i][1])kinds.add(kind);});
    return kinds.size?[...kinds].sort():null;
  }catch{return null;}
}

// An image replacement still needs a reviewed manifest, pinned hashes,
// identical paths and a complete local byte/decode check on both inventories.
function replacements(old,next){
  if(!Object.keys(old).length||Object.keys(old).length!==Object.keys(next).length)return null;
  const photos=[];
  for(const key of Object.keys(old)){
    if(!Object.hasOwn(next,key))return null;
    if(JSON.stringify(old[key])===JSON.stringify(next[key]))continue;
    if(!/^(furniture-disposal|junk-removal|appliance-removal)\/[a-z0-9-]+\.(webp|jpg|png)$/.test(key))return null;
    photos.push(key);
  }
  return photos.length?photos.sort():null;
}

// One new reciprocal article pair. Derive affected listings and article
// navigation from both catalogues. Never accept a caller's route list.
function articleScope(base,stage,changed){
  const load=(d,n)=>JSON.parse(fs.readFileSync(path.join(d,'content',n+'.json'),'utf8'));
  const old=load(base,'pages'),next=load(stage,'pages');
  const added=next.filter(p=>!old.some(q=>q.path===p.path));
  if(added.length!==2||added.some(p=>p.template!=='article'||p.postType!=='post'))return null;
  const routes=added.map(p=>p.path),fresh=p=>routes.includes(p);
  const pairs=load(stage,'language-pairs'),index=load(stage,'body-index');
  if(pairs[routes[0]]!==routes[1]||pairs[routes[1]]!==routes[0]||
    added.some(p=>p.language!==(p.path.startsWith('/zh/')?'zh':'en')||!/^\/[\p{L}0-9-]+\/$/u.test(p.path.replace(/^\/zh\//,'/'))))return null;
  const allowed=new Set(['pages','body-index','language-pairs','blog-covers','blog-posts'].map(n=>'content/'+n+'.json'));
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  for(const name of ['body-index','language-pairs','blog-covers']){
    const a=load(base,name),b=load(stage,name);
    if(routes.some(p=>Object.hasOwn(a,p)||!b[p])||!eq(a,Object.fromEntries(Object.entries(b).filter(([p])=>!fresh(p)))))return null;
  }
  const previous=load(base,'blog-posts'),posts=load(stage,'blog-posts');
  if(!eq(previous,posts.filter(p=>!fresh(p.path)))||routes.some(r=>posts.filter(p=>p.path===r).length!==1))return null;
  const shared=changed.filter(n=>!n.startsWith('content/')).sort();
  const services=['/unauthorized-structure-demolition/','/zh/清拆僭建物/'];
  if(shared.length){
    // Exact before AND after bytes of the reviewed 12L route, helper and CSS
    // changes. Even one unrelated declaration must disqualify this exception.
    const signature=digest(shared.map(n=>[n,...[base,stage].map(d=>fs.existsSync(path.join(d,n))?fs.readFileSync(path.join(d,n),'utf8'):null)]));
    if(signature!=='618163250e0fc5750f3b39af75c997955fdc6e6eb783d3267b5758f67ee7cf37'||
      !routes.includes('/zh/屋宇署清拆令指南/')||!routes.includes('/buildings-department-removal-order-guide/'))return null;
    shared.forEach(n=>allowed.add(n));
  }
  const mask=p=>shared.length&&services.includes(p.path)?{...p,description:null,seoTitle:null}:p;
  if(!eq(old.map(mask),next.filter(p=>!fresh(p.path)).map(mask)))return null;
  const selected=new Set([...routes,'/blog/','/zh/網誌/',...(shared.length?services:[])]);
  const body=p=>'content/bodies/'+index[p]?.id+'.html';
  for(const p of selected)allowed.add(body(p));
  if(changed.some(n=>!allowed.has(n)||!fs.existsSync(path.join(stage,n)))||
    routes.some(p=>!changed.includes(body(p))||fs.existsSync(path.join(base,body(p)))||index[p].kind!=='post'))return null;
  for(const route of routes){
    const group=posts.filter(p=>p.path.startsWith('/zh/')===route.startsWith('/zh/'));
    const i=group.findIndex(p=>p.path===route);
    for(const p of group){
      if(p===group[i-1]||p===group[i+1]||p.categories.some(c=>group[i].categories.includes(c)))selected.add(p.path);
    }
  }
  return classify([...selected].map(body),stage);
}

// Only the fourteen quoted field labels may differ in the reviewed helper.
// Pin the consuming code too, so a new caller cannot be silently omitted.
function quoteLabelsOnly(base,stage){
  const {sha}=require('./check-release-assets.cjs');
  const helper='lib/home-quote.ts';
  const consumers=files(base).filter(n=>/^(app|components|lib)\//.test(n)&&n!==helper&&/\.[cm]?[jt]sx?$/.test(n));
  if(sha(JSON.stringify(consumers.map(n=>[n,sha(fs.readFileSync(path.join(base,n)))])))!==
    '166d96d9ed75ac74d441460ffb69212e4621657d5b9669a0fd088f1b5b6d1ee1')return false;
  return [base,stage].every(dir=>{
    const source=fs.readFileSync(path.join(dir,helper),'utf8');
    const start=source.indexOf('const fields = zh ? ['),end=source.indexOf('const message =',start);
    if(start<0||end<0)return false;
    let labels=0;
    const masked=source.slice(start,end).replace(/"[^"\\\r\n]+"/g,()=>{labels++;return '""';});
    return labels===14&&sha(source.slice(0,start)+masked+source.slice(end))===
      'feb3f843af277ac2bfb94c051b106192f3f931c873985cc8e4f511dfc049b5b7';
  });
}
// This evidence comes from the actual tree comparison, never a CLI flag.
const textReceipts=new WeakSet();
function textOnlySource(old,next){
  // Mask only ordinary text between complete tags. Reject executable or
  // ambiguous markup rather than inferring that a code edit is copy.
  function shape(html){
    const token=/<\/?[a-zA-Z](?:[^<>"']|"[^"]*"|'[^']*')*>|[^<>]+/gy;
    const parts=[];
    while(token.lastIndex<html.length){
      const match=token.exec(html);
      if(!match || /^<(?:script|style|template|noscript|iframe|svg|textarea|xmp|plaintext)\b/i.test(match[0]))return null;
      const value=match[0];
      parts.push(value.startsWith('<')||!value.trim()?value:'TEXT');
    }
    return JSON.stringify(parts);
  }
  const prior=shape(old);
  return prior!==null && old!==next && prior===shape(next);
}
function scope(receipt,discover){
  textReceipts.delete(receipt);
  const {stage,rollbackFolder:base}=receipt;
  const before=new Set(files(base)),after=new Set(files(stage));
  const changed=[];
  for(const name of new Set([...before,...after])){
    // Build gate independently checks every public byte and pinned release tool.
    if(name.startsWith('public/') || (overlay.includes(name)&&name.startsWith('scripts/')&&name!=='scripts/release-assets.json'))continue;
    if(!after.has(name))return null;
    if(!before.has(name)){changed.push(name);continue;}
    // The offline test command migration alone does not affect runtime pages.
    if(name==='package.json'){
      const old=fs.readFileSync(path.join(base,name),'utf8');
      const updated=old.replace('"test:release": "node --test scripts/release-assets.test.cjs scripts/release-flow.test.cjs"',
        '"test:release": "node scripts/release-tests.cjs"');
      if(old!==updated&&updated===fs.readFileSync(path.join(stage,name),'utf8'))continue;
    }
    if(!fs.readFileSync(path.join(base,name)).equals(fs.readFileSync(path.join(stage,name))))changed.push(name);
  }
  if(!changed.length)return null;
  // 13G binds the complete reviewed runtime diff and verified parent.
  if(changed.length===14 && changed.includes('app/globals.css') && changed.includes('content/pages.json')){
    const {sha}=require('./check-release-assets.cjs');
    const fingerprint=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(fingerprint!=='8b4c2fe29982244998761caab34f532a6d5abcde6b72702853de160b96ae172e' ||
       require('./prepare-isolated-release.cjs').sourceHash(base)!=='66f205e266571c172dcf4bb9701d39b1d3ea751b4c9a9696eb57d384874cac35')return null;
    const routes=classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
    return routes?.length===12?routes:null;
  }
  // Reviewed WhatsApp-only migration. Pin both the full consumer tree and
  // the replacement helper. Other shared helper edits still require full review.
  if(changed.length===1 && changed[0]==='lib/home-quote.ts'){
    const {sourceHash}=require('./prepare-isolated-release.cjs');
    const {sha}=require('./check-release-assets.cjs');
    const migration=sourceHash(base)==='e1e6c3aad6990ce5d4e4920f51c1e092eb41292c30a4d0b67aee695d189e6aab' &&
       sha(fs.readFileSync(path.join(stage,changed[0])))==='31f37c68a35600767699f64c2d081df5d34fd458843399f89def4ef0b7ddccf0';
    if(!migration&&!quoteLabelsOnly(base,stage))return null;
    const index=JSON.parse(fs.readFileSync(path.join(stage,'content/body-index.json')));
    return classify(['4993',...['/furniture-disposal/','/junk-removal/','/appliance-removal/']
      .map(route=>index[route].id)].map(id=>'content/bodies/'+id+'.html'),stage);
  }
  if(changed.includes('content/pages.json')){
    const previous=JSON.parse(fs.readFileSync(path.join(base,'content/pages.json')));
    const next=JSON.parse(fs.readFileSync(path.join(stage,'content/pages.json')));
    if(previous.length!==next.length)return articleScope(base,stage,changed);
    // Only localised descriptions of existing services can join a body edit.
    // Titles, order, language, slugs, templates and all other fields stay fixed.
    const index=JSON.parse(fs.readFileSync(path.join(stage,'content/body-index.json')));
    const owners=changed.filter(n=>n!=='content/pages.json');
    let descriptions=0;
    for(const [i,page] of next.entries()){
      const old=previous[i];
      if(digest(old)===digest(page))continue;
      if(!['core-service','item-service','homepage'].includes(page.template) ||
         typeof page.description!=='string'||!page.description.trim()||
         typeof old.description!=='string'||page.description===old.description||
         digest({...page,description:old.description})!==digest(old))return null;
      const id=page.path==='/'?'4993':index[page.path]?.id;
      if(!id)return null;
      owners.push('content/bodies/'+id+'.html');
      descriptions++;
    }
    return descriptions?classify(owners,stage):null;
  }
  if(changed.some(n=>!before.has(n)))return null;
  const read=(dir,name)=>fs.readFileSync(path.join(dir,name),'utf8');
  // 12N changes only the two blog indexes. Bind both versions of the shared
  // renderer so even an additional change to an article cannot qualify.
  const layout='lib/company-layout.ts',blog='content/bodies/3518.html';
  if(changed.length===2 && changed.includes(layout) && changed.includes(blog)){
    if(digest([base,stage].map(dir=>read(dir,layout)))!=='ab3845867d2e6136fe36bdf70c839b03fabc252975951068a5774e7f243b7c18')return null;
    const blogs=classify([blog],stage);
    return blogs?.length===2 && blogs.includes('/blog/') && blogs.includes('/zh/網誌/') ? blogs : null;
  }
  const css='app/globals.css',manifest='scripts/release-assets.json';
  let kinds=[],photos=[];
  if(changed.includes(css)){
    kinds=componentStyles(read(base,css),read(stage,css));
    if(!kinds||!discover)return null;
    changed.splice(changed.indexOf(css),1);
  }
  if(changed.includes(manifest)){
    photos=replacements(JSON.parse(read(base,manifest)),JSON.parse(read(stage,manifest)));
    if(!photos||!discover)return null;
    changed.splice(changed.indexOf(manifest),1);
  }
  const pricing=changed.indexOf('components/shared-sections.tsx');
  if(pricing!==-1){
    const skeleton=dir=>pricingSkeleton(fs.readFileSync(path.join(dir,changed[pricing]),'utf8'));
    const original=skeleton(base);
    if(!original||original!==skeleton(stage))return null;
    changed[pricing]='content/bodies/4993.html';
  }
  const owners=changed.length?classify(changed,stage):[];
  if(!owners)return null;
  if(owners.length && !kinds.length && !photos.length && pricing===-1 &&
     changed.every(name=>/^content\/(bodies|sections)\/[a-z0-9-]+\.html$/.test(name) &&
       textOnlySource(read(base,name),read(stage,name))))textReceipts.add(receipt);
  return kinds.length||photos.length?discover(receipt,owners,kinds,photos):owners;
}

// Read only server HTML to discover consumers. No caller-supplied route list.
// Any missing consumer or unsupported page ownership requires full review.
async function discoverConsumers({stage,url},owners,kinds,photos){
  const load=name=>JSON.parse(fs.readFileSync(path.join(stage,'content',name+'.json')));
  const pages=load('pages').filter(p=>p.template!=='category');
  const pairs=load('language-pairs'),index=load('body-index');
  const selected=new Set(owners),seen=new Set(),queue=pages.slice();
  const selectors={tiles:'.furniture-tiles',guides:'.blog-grid',
    faq:'details[name="faq"],details[name="guide-faq"],.service-faq > details,[data-shared="faq"] > details'};
  const {parse}=require('next/dist/compiled/node-html-parser');
  await Promise.all(Array.from({length:8},async()=>{
    while(queue.length){
      const route=queue.pop().path;
      const response=await fetch(url+route,{redirect:'manual',signal:AbortSignal.timeout(30000)});
      assert.equal(response.status,200,route+' component discovery');
      const html=await response.text(),doc=parse(html);
      assert(doc.querySelector('main')&&decodeURI(doc.querySelector('link[rel=canonical]')?.getAttribute('href'))===prod+route,route+' discovery canonical');
      const matches=kinds.filter(k=>doc.querySelector(selectors[k]));
      for(const name of photos)if(html.includes(name)||html.includes(encodeURIComponent(name)))matches.push(name);
      if(!matches.length)continue;
      matches.forEach(m=>seen.add(m));
      selected.add(route);
      if(pairs[route])selected.add(pairs[route]);
    }
  }));
  if(seen.size!==kinds.length+photos.length||selected.size>=pages.length)return null;
  const result=classify([...selected].map(p=>'content/bodies/'+(p==='/'?'4993':index[p]?.id)+'.html'),stage);
  if(!result||result.length!==selected.size||result.some(p=>!selected.has(p)))return null;
  console.log('Component consumers',kinds,photos,result.length,'of',pages.length);
  return result;
}
const releaseScope=receipt=>scope(receipt,discoverConsumers);

function verifyPage(doc,route,partner,catalogue=require('../content/pages.json')){
  const canonical=prod+route;
  assert.equal(doc.querySelectorAll('main h1').length,1,route+' H1');
  assert(doc.querySelector('title')?.text.trim() && doc.querySelector('meta[name=description]')?.getAttribute('content')?.trim(),route+' metadata');
  assert(!/noindex/i.test(doc.querySelector('meta[name=robots]')?.getAttribute('content')||''),route+' noindex');
  const links=doc.querySelectorAll('link[hreflang]').map(l=>decodeURI(l.getAttribute('href')));
  if(partner)assert(links.includes(canonical)&&links.includes(prod+partner),route+' language pair');
  else assert.equal(links.length,0,route+' unexpected alternates');
  const types=doc.querySelectorAll('script[type="application/ld+json"]').flatMap(tag=>{
    const obj=JSON.parse(tag.text);return obj['@graph']||[obj];
  });
  const template=catalogue.find(x=>x.path===route)?.template;
  const en=route.startsWith('/zh/') && partner ? partner : route;
  const expected={
    '/':['WebPage','FAQPage','LocalBusiness','Organization'],
    '/blog/':['CollectionPage'], '/locations/':['CollectionPage'],
    '/contact/':['ContactPage'], '/our-story/':['AboutPage'], '/faq/':['FAQPage'],
    '/demolition-projects/':['CollectionPage','FAQPage'],
    '/demolition-prices/':['WebPage','FAQPage'], '/demolition-faq/':['WebPage','FAQPage']
  };
  const service=['core-service','item-service','moving','demolition'].includes(template)||en==='/donation/';
  const required=expected[en]|| (service?['WebPage','Service']:template==='article'?['WebPage','BlogPosting']:['WebPage']);
  if(route==='/')required.push('WebSite');
  if(template!=='homepage')required.push('BreadcrumbList');
  const actual=types.flatMap(o=>o['@type']);
  for(const name of required)assert(actual.includes(name),route+' '+name);
  const quotes=doc.querySelectorAll('main a[href^="https://wa.me/"]');
  // Three pages cite the recycling contractor separately from Speedy Move.
  const contractor=en==='/refrigerator-removal/'||route==='/zh/香港十大最大垃圾處理場/';
  const referrals=quotes.filter(a=>a.getAttribute('href')==='https://wa.me/85260815096' && a.text.trim()==='6081 5096');
  assert.equal(referrals.length,contractor?1:0,route+' recycling contact');
  const own=quotes.filter(a=>!referrals.includes(a));
  assert(own.every(a=>new URL(a.getAttribute('href')).pathname==='/85298477838'),route+' WhatsApp');
  if(template!=='article'||(!partner&&!contractor))assert(own.length,route+' missing WhatsApp');
  if(junk.includes(route)){
    assert.equal(doc.querySelectorAll('[data-shared="faq"] details').length,8);
    assert.equal(doc.querySelectorAll('details.clearance-info').length,5);
  }
}

function verifyHome(doc,route){
  const english=route==='/';
  const a=doc.querySelector('header a[aria-label="'+(english?'繁體中文':'EN — English')+'"]');
  assert(a && decodeURI(a.getAttribute('href'))===(english?'/zh/首頁/':'/'),route+' homepage language switch');
}

function matchesPair(record,routes,urls){
  if(!routes)return false;
  const v=record.verification;
  assert.equal(v.candidate,'passed');
  assert.equal(v.live,'passed');
  assert(routes.length>0 && new Set(routes).size===routes.length);
  assert.equal(v.pages,routes.length);
  assert.deepEqual(v.routes,routes,'Recorded service scope changed');
  return urls.length>0 && urls.every(u=>new URL(u).origin===prod && routes.includes(decodeURI(new URL(u).pathname)));
}

async function verifyFocused(id,urls){
  const {current,parent,sourceHash}=require('./prepare-isolated-release.cjs');
  const record=current();
  if(record.deployment!==id||record.verification?.mode!=='focused')return false;
  const receipt=JSON.parse(fs.readFileSync(path.join(parent,id+'.json')));
  assert.deepEqual(record,JSON.parse(fs.readFileSync(path.join(parent,id+'.verified.json'))));
  assert.equal(receipt.id,id);
  assert.equal(receipt.stage,record.folder);
  assert.equal(sourceHash(receipt.stage),record.sha256);
  assert.equal(sourceHash(receipt.rollbackFolder),receipt.previousSource);
  const routes=await releaseScope(receipt);
  if(!matchesPair(record,routes,urls))return false;
  await require('./check-build.cjs').buildGate(receipt.stage);
  const result=await require('./check-release-origin.cjs').audit(prod,receipt.stage,routes,receipt.rollbackFolder);
  assert.equal(digest(result),record.verification.pageHash,'Live pages changed since promotion');
  return true;
}
module.exports={textOnlySource,isTextReceipt:r=>textReceipts.has(r),matchesPair,classify,scope,releaseScope,componentStyles,replacements,discoverConsumers,verifyPage,verifyHome,verifyFocused,verifySitemapPaths};
