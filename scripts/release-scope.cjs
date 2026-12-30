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
function scope(receipt){
  const {stage,rollbackFolder:base}=receipt;
  const before=new Set(files(base)),after=new Set(files(stage));
  const changed=[];
  for(const name of new Set([...before,...after])){
    // Build gate independently checks every public byte and pinned release tool.
    if(name.startsWith('public/') || (overlay.includes(name)&&name.startsWith('scripts/')&&name!=='scripts/release-assets.json'))continue;
    if(!before.has(name)||!after.has(name))return null;
    if(!fs.readFileSync(path.join(base,name)).equals(fs.readFileSync(path.join(stage,name))))changed.push(name);
  }
  if(!changed.length)return null;
  const pricing=changed.indexOf('components/shared-sections.tsx');
  if(pricing!==-1){
    const skeleton=dir=>pricingSkeleton(fs.readFileSync(path.join(dir,changed[pricing]),'utf8'));
    const original=skeleton(base);
    if(!original||original!==skeleton(stage))return null;
    changed[pricing]='content/bodies/4993.html';
  }
  return classify(changed,stage);
}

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
  const routes=scope(receipt);
  if(!matchesPair(record,routes,urls))return false;
  await require('./check-build.cjs').buildGate(receipt.stage);
  const result=await require('./check-release-origin.cjs').audit(prod,receipt.stage,routes);
  assert.equal(digest(result),record.verification.pageHash,'Live pages changed since promotion');
  return true;
}
module.exports={matchesPair,classify,scope,verifyPage,verifyHome,verifyFocused};
