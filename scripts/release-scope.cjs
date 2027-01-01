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
// are private to the homepage branch. Any markup or code change needs a separate ownership rule.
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
    ['.whatsapp-float','float'],
    ['.touch-links > a, .touch-group > button, .touch-panel .service-all','header'],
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

// Compare whole service blocks, including nested rules. Never infer ownership
// from a route supplied by the caller or a substring of a selector list.
// A reusable release unit is one literal top-level wrapper and its two bodies.
// Reconstruct it from the verified base. Never splice the rest of a draft stylesheet.
const wrapper=/^article\.service-page:has\(\.([a-z][a-z0-9-]*-types)\)$/;
function isolatedBlock(old,draft,marker){
  const parse=require('postcss').parse;
  const find=css=>{
    const nodes=parse(css).nodes.filter(n=>n.toString().includes('.'+marker));
    if(!nodes.length)return null;
    const [rule]=nodes;
    assert(nodes.length===1 && rule.type==='rule' && !rule.raws.selector &&
      wrapper.exec(rule.selector)?.[1]===marker,'Ambiguous service CSS: '+marker);
    const start=rule.source.start.offset,end=rule.source.end.offset;
    const text=css.slice(start,end);
    assert.equal(text,rule.toString(),'Unproven service CSS boundaries');
    checkWrapper(text,marker);
    return {start,end,text};
  };
  const a=find(old),b=find(draft);
  const normalize=s=>s.replace(/\r\n/g,'\n');
  assert(b && (!a||normalize(b.text)!==normalize(a.text)),'Missing or unchanged service CSS: '+marker);
  return a?old.slice(0,a.start)+b.text+old.slice(a.end):old+'\n'+b.text+'\n';
}
function checkWrapper(text,marker){
  // Only a literal pseudo-element on the current parent is allowed to use &.
  const safe=text.replace(/&::before\s*\{\s*content:\s*none;\s*\}/g,'::before { content: none; }');
  assert(!/[\\&]/.test(safe) && serviceStyles('',safe)?.[0]===marker,'Unsafe service CSS: '+marker);
  const tree=require('postcss').parse(safe);
  tree.walkAtRules(rule=>assert(rule.name==='media' && /^\((?:(?:min|max)-width:\s*\d+px|(?:\d+px <= )?width < \d+px)\)$/.test(rule.params),'Unproven nested media'));
  tree.walkRules(rule=>{
    if(rule.parent.type!=='root')assert(!rule.raws.selector && !/(^|,)\s*[+~]|[{}@]/.test(rule.selector),'Unproven nested selector');
  });
}
function markerFiles(dir,names,marker){
  const hits=[];
  for(const file of names){
    if(!/^(app|components|content|lib)\//.test(file)||!/\.(?:html|[cm]?[jt]sx?|json|mdx?)$/.test(file))continue;
    const text=fs.readFileSync(path.join(dir,file),'utf8');
    if(!text.includes(marker))continue;
    assert(/^content\/bodies\/[a-z0-9-]+\.html$/.test(file) &&
      require('next/dist/compiled/node-html-parser').parse(text).querySelector('.'+marker),'Shared or nonliteral marker: '+marker);
    hits.push(file);
  }
  return hits.sort();
}
function provePair(base,stage,before,after,marker,old){
  const bodies=markerFiles(stage,after,marker);
  assert.equal(bodies.length,2,'Expected two service bodies');
  const prior=markerFiles(base,before,marker);
  // A first introduction must have no prior consumers or styles at all.
  if(prior.length || old.includes('.'+marker))assert.deepEqual(prior,bodies,'Service ownership changed');
  const routes=serviceOwners(stage,[marker],bodies);
  assert(routes?.length===2,'Expected one bilingual item service');
  assert.deepEqual(classify(bodies,base),routes.slice().sort(),'Parent pair mismatch');
  return {routes:routes.sort(),bodies};
}
const serviceFile=/^app\/services\/([a-z][a-z0-9-]*)\.css$/;
const globals='app/globals.css',entry='app/site.css';
const cssRead=(dir,file)=>fs.readFileSync(path.join(dir,file),'utf8');
function serviceImport(file){
  return '@import "./'+file.slice(4)+'";';
}
function checkServiceFile(source,marker){
  const nodes=require('postcss').parse(source).nodes;
  assert(nodes.length===1 && nodes[0].type==='rule' && !nodes[0].raws.selector &&
    wrapper.exec(nodes[0].selector)?.[1]===marker,'Expected a single service wrapper');
  checkWrapper(nodes[0].toString(),marker);
}
// Derive the only permissible migration from the verified parent. Never carry
// neighboring draft CSS or import changes into a release.
function extraction(base,file){
  const marker=serviceFile.exec(file)[1]+'-types';
  const css=cssRead(base,globals),imports=cssRead(base,entry);
  const nodes=require('postcss').parse(css).nodes.filter(n=>n.toString().includes('.'+marker));
  assert.equal(nodes.length,1,'Missing or ambiguous service block');
  const block=nodes[0].toString();
  checkServiceFile(block,marker);
  const anchor='@import "./review-controls.css";';
  assert(imports.split(anchor).length===2 && !imports.includes(file.slice(4)),'Ambiguous CSS imports');
  const start=nodes[0].source.start.offset,end=nodes[0].source.end.offset;
  assert.equal(css.slice(start,end),block,'Unproven service block boundaries');
  return {[globals]:css.slice(0,start)+css.slice(end),[file]:block+'\n',
    [entry]:imports.replace(anchor,serviceImport(file)+'\n'+anchor)};
}
function serviceFileScope(base,stage,before,after,changed,file,receipt){
  const marker=serviceFile.exec(file)[1]+'-types';
  const proof=provePair(base,stage,before,after,marker,cssRead(base,globals));
  assert.deepEqual(markerFiles(base,before,marker),proof.bodies,'Missing prior ownership');
  const next=cssRead(stage,file);
  checkServiceFile(next,marker);
  if(!before.has(file)){
    const expected=extraction(base,file);
    assert.deepEqual([...changed].sort(),Object.keys(expected).sort());
    for(const [name,value] of Object.entries(expected))assert.equal(cssRead(stage,name),value);
    styleReviews.set(receipt,{migration:Object.keys(expected).map(name=>({
      ...styleSummary(before.has(name)?cssRead(base,name):'',expected[name]),file:name
    }))});
  }else{
    assert(changed.every(n=>n===file||proof.bodies.includes(n)));
    assert.equal(cssRead(stage,entry).split(serviceImport(file)).length,2,'Unexpected import count');
    assert(!cssRead(stage,globals).includes('.'+marker),'Duplicate global service CSS');
    const old=cssRead(base,file);
    checkServiceFile(old,marker);
    assert.notEqual(old.replace(/\r\n/g,'\n'),next.replace(/\r\n/g,'\n'));
    styleReviews.set(receipt,{...styleSummary(old,next),file});
  }
  return proof.routes;
}
function isolateServicePair(base,stage,changes){
  const file=changes.find(n=>serviceFile.test(n));
  if(file && !fs.existsSync(path.join(base,file))){
    const expected=extraction(base,file);
    assert.deepEqual([...changes].sort(),Object.keys(expected).sort(),'Select only the three CSS migration files');
    assert(cssRead(stage,file)===expected[file] && cssRead(stage,entry)===expected[entry],
      'Service migration requires unchanged rules and one new import');
    assert(!cssRead(stage,globals).includes('.'+serviceFile.exec(file)[1]+'-types'),'Duplicate service rules');
    fs.writeFileSync(path.join(stage,globals),expected[globals]);
    console.log('Extracted',file,'from verified CSS. Other draft styles excluded.');
    return;
  }
  const css='app/globals.css',bodies=changes.filter(n=>/^content\/bodies\/[a-z0-9-]+\.html$/.test(n)).sort();
  if(changes.length!==3||!changes.includes(css)||bodies.length!==2)return;
  const read=(dir,n)=>fs.readFileSync(path.join(dir,n),'utf8');
  const old=read(base,css),draft=read(stage,css);
  if(old===draft)return;
  const after=files(stage);
  const candidates=require('postcss').parse(draft).nodes.map(n=>wrapper.exec(n.selector)?.[1])
    .filter(m=>m && bodies.every(n=>read(stage,n).includes(m)));
  if(!candidates.length)return;
  const markers=candidates.filter(m=>!after.some(n=>n.startsWith('content/bodies/')&&!bodies.includes(n)&&read(stage,n).includes(m)));
  assert.equal(markers.length,1,'Ambiguous service wrappers');
  const [marker]=markers;
  const proof=provePair(base,stage,files(base),after,marker,old);
  assert.deepEqual(proof.bodies,bodies,'Selected service bodies mismatch');
  const next=isolatedBlock(old,draft,marker);
  assert.equal(read(stage,css),draft,'Candidate stylesheet changed during isolation');
  fs.writeFileSync(path.join(stage,css),next);
  assert.deepEqual(scope({stage,rollbackFolder:base}),proof.routes,'Isolated service scope drift');
  console.log('Isolated CSS wrapper:',marker,'All other styles retained from verified base.',proof.routes);
}
function serviceStyles(before,after){
  const parse=require('postcss').parse;
  function project(css){
    const blocks=[];
    function visit(node,media=[]){
      if(node.type==='atrule' && node.name==='media' && node.nodes &&
         /^\((?:(?:min|max)-width:\s*\d+px|(?:\d+px <= )?width < \d+px)\)$/.test(node.params)){
        const rest=node.nodes.map(x=>visit(x,[...media,node.params])).filter(Boolean);
        if(!rest.length && node.nodes.length)return null;
        return [node.params,rest];
      }
      if(node.type==='rule'){
        const match=/^(?:article\.service-page:has\(\.([a-z][a-z0-9-]*-types)\)|\.clearance-page #(sofa-alternatives))((?: (?:> )?[.#]?[a-z][a-z0-9-]*)*)$/.exec(node.selector);
        if(match && !node.raws.selector){
          const marker=match[1]||match[2];
          node.walk(n=>{
            if(n.type==='atrule' && (n.name!=='media'||!n.nodes))throw Error('Global at-rule');
            if(n.type==='rule' && /[&\\@]/.test(n.selector))throw Error('Unproven nesting');
            if(n.type==='decl' && (!/^[a-z][-a-z]*$/.test(n.prop)||/url|image|attr\(|expression|[\\{}]/i.test(n.value)))throw Error('Unproven declaration');
          });
          blocks.push([marker,media,node.toString()]);
          return null;
        }
      }
      return node.toString();
    }
    const rest=parse(css).nodes.map(n=>visit(n)).filter(Boolean);
    return {rest,blocks};
  }
  try{
    const a=project(before),b=project(after);
    if(digest(a.blocks)===digest(b.blocks)||digest(a.rest)!==digest(b.rest))return null;
    // Include unchanged markers too when blocks are reordered.
    return [...new Set([...a.blocks,...b.blocks].map(x=>x[0]))];
  }catch{return null;}
}
function serviceOwners(dir,markers,names){
  const owners=new Map(markers.map(m=>[m,new Set()]));
  for(const file of names){
    if(!/^(app|components|content|lib)\//.test(file)||!/\.(?:html|[cm]?[jt]sx?|json|mdx?)$/.test(file))continue;
    const text=fs.readFileSync(path.join(dir,file),'utf8');
    for(const [marker,hits] of owners){
      if(!text.includes(marker))continue;
      if(!/^content\/bodies\/[a-z0-9-]+\.html$/.test(file))return null;
      hits.add(file);
    }
  }
  const routes=new Set();
  const pairs=JSON.parse(fs.readFileSync(path.join(dir,'content/language-pairs.json')));
  const items=new Set(JSON.parse(fs.readFileSync(path.join(dir,'content/pages.json')))
    .filter(page=>page.template==='item-service').map(page=>page.path));
  for(const hits of owners.values()){
    if(hits.size!==2)return null;
    const pair=classify([...hits],dir);
    if(pair?.length!==2||pairs[pair[0]]!==pair[1]||!pair.every(p=>items.has(p)))return null;
    pair.forEach(p=>routes.add(p));
  }
  return [...routes];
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
const styleReviews=new WeakMap();
function styleSummary(before,after){
  const a=before.split('\n'),b=after.split('\n');
  let first=0,end=a.length,last=b.length;
  while(first<end && first<last && a[first]===b[first])first++;
  while(end>first && last>first && a[end-1]===b[last-1]){end--;last--;}
  return {file:'app/globals.css',firstLine:first+1,removed:a.slice(first,end),added:b.slice(first,last)};
}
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
// A locale-only footer branch has all active URLs in that locale as
// consumers. Explicit body and section edits also include their translations.
function localizedConsumers(catalogue,owners,language){
  if(!owners?.length)return null;
  const pages=catalogue.filter(row=>row.template!=='category');
  if(pages.some(p=>!['zh','en'].includes(p.language)||p.path.startsWith('/zh/')!==(p.language==='zh')))return null;
  const targets=pages.filter(p=>p.language===language);
  if(!targets.length||owners.some(p=>!pages.some(row=>row.path===p)))return null;
  const routes=new Set([...owners,...targets.map(p=>p.path)]);
  return routes.size<pages.length?[...routes].sort():null;
}
// Only the literal paths and labels in the shared bilingual footer may
// vary. A new branch, handler, style, external URL or page-specific rule
// cannot qualify as a simple link edit.
function footerLinks(source){
  const links=[];
  function link(zh,en,zhText,enText){
    links.push({zh,en,zhText,enText});
    return '#footer-link-'+links.length;
  }
  const shape=source
    .replace(/<Link href=\{chinese \? "(\/zh\/[^"{}<>]*)" : "(\/[^"{}<>]*)"\}>\{chinese \? "([^"{}<>\\\n]+)" : "([^"{}<>\\\n]+)"\}<\/Link>/g,
      (_,zh,en,a,b)=>link(zh,en,a,b))
    .replace(/\{chinese \? <Link href="(\/zh\/[^"{}<>]*)">([^<>{}&\n]+)<\/Link> : <Link href="(\/[^"{}<>]*)" hrefLang="en">([^<>{}&\n]+)<\/Link>\}/g,
      (_,zh,a,en,b)=>link(zh,en,a,b));
  return {shape,links};
}
function footerScope(base,stage,changed){
  const file='components/site-footer.tsx',read=dir=>fs.readFileSync(path.join(dir,file),'utf8');
  const before=footerLinks(read(base)),after=footerLinks(read(stage));
  if(before.shape!==after.shape || after.links.length!==3 ||
    digest(before.links)===digest(after.links))return null;
  const load=n=>JSON.parse(fs.readFileSync(path.join(stage,'content',n+'.json')));
  const pairs=load('language-pairs'),pages=load('pages').filter(x=>x.template!=='category');
  const paths=new Set(pages.map(p=>p.path));
  if(paths.size!==pages.length || !after.shape.includes('const chinese = pathname.startsWith("/zh/") || pathname === "/zh";'))return null;
  for(const {zh,en,zhText,enText} of after.links){
    if(!paths.has(zh)||!paths.has(en)||pairs[en]!==zh||pairs[zh]!==en||
       !zhText.trim()||!enText.trim()||en.startsWith('/zh/'))return null;
  }
  const other=changed.filter(n=>n!==file);
  const owners=other.length?classify(other,stage):[];
  if(!owners)return null;
  const selected=new Set(owners);
  for(const en of ['/','/furniture-disposal/']){
    const zh=pairs[en];
    if(!paths.has(en)||!paths.has(zh)||pairs[zh]!==en)return null;
    selected.add(en);selected.add(zh);
  }
  return selected.size<paths.size?[...selected].sort():null;
}
// Sample a shared presentation change only when the surrounding code,
// menu hierarchy and behavior are unchanged. No caller supplies routes.
const headerFile='components/site-header.tsx',menuFile='content/menus.json',
  floatFile='components/whatsapp-button.tsx',footerFile='components/site-footer.tsx';
const sharedFiles=[headerFile,menuFile,floatFile,footerFile,'app/globals.css'];
function sharedRules(base,stage,changed){
  if(!['pages','language-pairs','body-index'].every(n=>fs.existsSync(path.join(stage,'content',n+'.json'))))return null;
  const read=(dir,n)=>fs.readFileSync(path.join(dir,n),'utf8');
  const samples=new Set(['/','/furniture-disposal/']);
  const checks={header:false,menu:[],styles:[]};
  const load=n=>JSON.parse(read(stage,'content/'+n+'.json'));
  const pairs=load('language-pairs');
  const pages=load('pages').filter(p=>p.template!=='category');
  const paths=new Set(pages.map(p=>p.path));
  if(paths.size!==pages.length)return null;
  if(changed.includes(headerFile)){
    function header(text){
      const labels=[];
      const shape=text.replace(/(const enquiryLabel = chinese \? |aria-label=\{chinese \? )"([^"\\\n{}<>]+)" : "([^"\\\n{}<>]+)"/g,(_,prefix,zh,en)=>{
        labels.push([zh,en]);return prefix+'#label';
      });
      return {shape,labels};
    }
    const a=header(read(base,headerFile)),b=header(read(stage,headerFile));
    if(a.shape!==b.shape||b.labels.length!==3||b.labels.flat().some(x=>!x.trim())||
       digest(a.labels)===digest(b.labels))return null;
    checks.labels=b.labels;
    checks.header=true;
  }
  if(changed.includes(menuFile)){
    const a=JSON.parse(read(base,menuFile)),b=JSON.parse(read(stage,menuFile));
    if(!Array.isArray(b)||a.length!==b.length)return null;
    const main=b.filter(x=>x.menu==='main-menu'&&x.parent==='0'&&x.url.startsWith('/'));
    if(new Set(main.map(x=>x.url)).size!==main.length)return null;
    for(const [i,row] of b.entries()){
      const old=a[i];
      if(digest(row)===digest(old))continue;
      const zh=row.menu==='menu-hk';
      if(row.parent!=='0'||!['main-menu','menu-hk'].includes(row.menu)||
        digest({...old,title:row.title,url:row.url})!==digest(row)||
        typeof row.title!=='string'||!row.title.trim()||/[<>&{}\\\r\n]/.test(row.title)||
        ![old.url,row.url].every(u=>paths.has(u)&&paths.has(pairs[u])&&pairs[pairs[u]]===u&&u.startsWith('/zh/')===zh)||
        b.some(item=>item.menu===row.menu&&item.parent===row.id)||
        b.some(item=>item!==row&&item.menu===row.menu&&item.parent==='0'&&item.url===row.url)||
        !main.some(item=>item.url===(zh?pairs[row.url]:row.url)))return null;
      checks.menu.push({zh,href:row.url,label:row.title});
    }
    if(!checks.menu.length)return null;
    checks.header=true;
  }
  if(changed.includes(floatFile)){
    const mask=text=>text.replace(/aria-label="([^"{}<>\\\n]+)"/,'aria-label="#"');
    const a=read(base,floatFile),b=read(stage,floatFile);
    checks.float=b.match(/aria-label="([^"]+)"/)?.[1];
    if(a===b||mask(a)!==mask(b)||!checks.float?.trim()||!b.includes('href={site.whatsapp}'))return null;
  }
  if(changed.includes('app/globals.css')){
    const css='app/globals.css';
    const kinds=componentStyles(read(base,css),read(stage,css));
    if(!kinds)return null;
    checks.styles=kinds;
    if(kinds.includes('faq')){
      samples.add('/faq/');
      samples.add('/sell-donate-recycle-furniture-hong-kong/');
    }
    if(kinds.includes('guides'))samples.add('/blog/');
    if(kinds.includes('header'))checks.header=true;
  }
  const direct=changed.filter(n=>!sharedFiles.includes(n));
  const owners=changed.includes(footerFile)?footerScope(base,stage,[footerFile,...direct]):
    direct.length?classify(direct,stage):[];
  if(!owners)return null;
  const selected=new Set(owners);
  for(const p of samples){
    if(!paths.has(p)||!paths.has(pairs[p])||pairs[pairs[p]]!==p)return null;
    selected.add(p);selected.add(pairs[p]);
  }
  if(selected.size>=pages.length)return null;
  return {routes:[...selected].sort(),checks};
}
function sharedChecks(base,stage){
  if(!base)return null;
  const files=sharedFiles.filter(n=>fs.existsSync(path.join(base,n))&&fs.existsSync(path.join(stage,n))&&
    !fs.readFileSync(path.join(base,n)).equals(fs.readFileSync(path.join(stage,n))));
  return files.length?sharedRules(base,stage,files)?.checks:null;
}
async function checkSharedUI(page,route,width,rules){
  if(!rules)return;
  const zh=route.startsWith('/zh/'),mobile=width===390;
  const header=page.locator('header.site-nav');
  const toggle=header.locator('.header-tools button[aria-expanded]:visible').last();
  if(rules.header&&mobile){
    // This inline property is set by SiteHeader's mount effect. Clicking
    // server markup before the handlers attach can lose the first tap.
    await page.waitForFunction(()=>document.documentElement.style.getPropertyValue('--scrollbar-half')!=='',null,{timeout:10000});
    await toggle.click({timeout:5000});
    await header.locator('nav.touch-menu').waitFor({state:'visible',timeout:4000});
  }
  const failures=await page.evaluate(({rules,zh,mobile,route})=>{
    const errors=[],find=s=>document.querySelector(s);
    const visible=e=>!!e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;
    if(rules.header){
      const nav=find(mobile?'header nav.touch-menu':'header .header-bar nav');
      const quote=find(mobile?'header .touch-quote':'header .header-tools > div a[href*="wa.me"]');
      const i=zh?0:1;
      if(!visible(nav)||nav.scrollWidth>nav.clientWidth+1)errors.push('menu overflow or hidden');
      if(!visible(quote)||!quote.href.includes('wa.me/85298477838'))errors.push('header WhatsApp');
      if(rules.labels&&(nav?.getAttribute('aria-label')!==rules.labels[mobile?2:1][i]||
        quote?.getAttribute('aria-label')!==rules.labels[0][i]))errors.push('header labels');
      for(const link of rules.menu.filter(x=>x.zh===zh)){
        if(![...nav.querySelectorAll('a')].some(a=>visible(a)&&decodeURI(a.getAttribute('href'))===link.href&&
           a.textContent.trim()===link.label))errors.push('menu link '+link.href);
      }
    }
    if(rules.float||rules.styles.includes('float')){
      const button=find('.whatsapp-float'),box=button?.getBoundingClientRect();
      if(!visible(button)||!button.href.includes('wa.me/85298477838')||box.width<44||box.height<44||
        box.right>innerWidth||box.bottom>innerHeight||(rules.float&&button.getAttribute('aria-label')!==rules.float))
        errors.push('floating WhatsApp');
    }
    for(const [kind,selector] of Object.entries({tiles:'.furniture-tiles',guides:'.blog-grid',faq:'main details:not(.clearance-info) > summary'})){
      if(!rules.styles.includes(kind))continue;
      const expected={
        tiles:['/furniture-disposal/','/zh/棄置傢俬/'],
        guides:['/','/zh/首頁/','/furniture-disposal/','/zh/棄置傢俬/','/blog/','/zh/網誌/'],
        faq:['/','/zh/首頁/','/furniture-disposal/','/zh/棄置傢俬/','/faq/','/zh/常見問題/','/sell-donate-recycle-furniture-hong-kong/','/zh/二手傢俬轉售捐贈回收/']
      };
      if(expected[kind].includes(route)&&![...document.querySelectorAll(selector)].some(visible))errors.push('missing '+kind);
      for(const el of document.querySelectorAll(selector)){
        if(visible(el)&&el.getBoundingClientRect().right>innerWidth+1)errors.push(kind+' overflow');
      }
    }
    return errors;
  },{rules,zh,mobile,route});
  if(rules.header&&mobile){
    await toggle.click({timeout:4000});
    await header.locator('nav.touch-menu').waitFor({state:'hidden',timeout:4000});
  }
  assert.deepEqual(failures,[],route+' shared components '+width+': '+failures.join(', '));
}
function scope(receipt){
  styleReviews.delete(receipt);
  textReceipts.delete(receipt);
  const {stage,rollbackFolder:base}=receipt;
  const before=new Set(files(base)),after=new Set(files(stage));
  const changed=[];
  for(const name of new Set([...before,...after])){
    // The build gate checks packaging, protected and changed assets, and pinned tools.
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
  const sheet=changed.find(n=>serviceFile.test(n));
  if(sheet){
    try{return serviceFileScope(base,stage,before,after,changed,sheet,receipt);}
    catch{return null;}
  }
  // Only this verified transition adds the English grid section to the shared renderer.
  if(changed.includes('lib/home-layout.ts') && changed.includes('content/sections/junk-items.html')){
    const {sourceHash,junkSelection}=require('./prepare-isolated-release.cjs');
    const {sha}=require('./check-release-assets.cjs');
    const parent=sourceHash(base);
    if(!junkSelection(parent,changed))return null;
    const pin=sha(JSON.stringify([...changed].sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    const expected=parent==='436be6b7b62f00b7faea49d97fdf8c25d310bd0c1c8fa6b0aa8f2f5facc762c0'
      ? 'f901d510f5dc4b67e165e7a10d61909ef2200602023a02657cc7b53eb5c58336'
      : '524fb7867572edd418e10b531c9a40b5384d23cfe1e07d26fcc2fc9700b98ae7';
    if(pin!==expected)return null;
    const owners=classify(changed.filter(n=>n.startsWith('content/')),stage);
    return owners?.length===2 && junk.every(p=>owners.includes(p)) ? owners : null;
  }
  if(changed.length===7 && changed.includes('content/bodies/8702.html') && changed.includes('scripts/release-assets.json')){
    const {sha}=require('./check-release-assets.cjs');
    const pin=sha(JSON.stringify([...changed].sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(pin!=='022fbc58f8312230cb28c845b8f92f596876539d8ffb3f42d04b36ce6375ccd8' ||
      require('./prepare-isolated-release.cjs').sourceHash(base)!=='9474d1055cde2fa7e8e77b70918c871f17908895ee0d5a217b58898f55d767b2')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  const onlyCss=changed.length===1 && changed[0]==='app/globals.css';
  if(onlyCss){
    const [old,next]=[base,stage].map(dir=>fs.readFileSync(path.join(dir,'app/globals.css'),'utf8'));
    // Exact washer-only rule with unchanged bilingual bodies.
    if(require('./check-release-assets.cjs').sha(next)==='a08e2bba322d283fdc5087ee240a57653b9c085f806b9d2f8a20890f6ecfe0c4' &&
       require('./prepare-isolated-release.cjs').sourceHash(base)==='66f2932af47c82531b68fc1ee580f99a4df11a20cde3eaa1f388dee4dfad8bfe'){
      styleReviews.set(receipt,styleSummary(old,next));
      return classify(['content/bodies/8560.html','content/bodies/10640.html'],stage);
    }
    if(old.replace('.blog-index:is(#furniture-disposal, #junk-removal) .blog-grid:has(> :only-child) {','.blog-index[data-section] .blog-grid:has(> :only-child) {')===next &&
       require('./prepare-isolated-release.cjs').sourceHash(base)==='6b710fe7d0fdb10077732a53f531c81f6513a07cf0bb7463e646c3e32ad7a951'){
      styleReviews.set(receipt,styleSummary(old,next));
      return classify(['content/bodies/3518.html'],stage);
    }
  }
  // Exact appliance grid and FAQ pair. The previous furniture grids both have nine tiles.
  if([...changed].sort().join(' ')==='app/globals.css content/bodies/10648.html content/bodies/8524.html'){
    const {sha}=require('./check-release-assets.cjs');
    const pin=sha(JSON.stringify([...changed].sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(pin!=='1b1045c1f73bd6963fc83d3a07d71158310222accfb935938c304a77984c8b10' || require('./prepare-isolated-release.cjs').sourceHash(base)!=='c64a34be58e81e26b74c964412ced54b7301d411de9041ba3e35ff8a4113d809')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  // Exact reviewed exercise-equipment dispatcher, scoped styles, catalogue and translated bodies.
  if(changed.length===6 && changed.includes('content/bodies/8627.html') && changed.includes('scripts/disposal-category-changes.json')){
    const {sourceHash,exerciseSelection}=require('./prepare-isolated-release.cjs');
    const {sha}=require('./check-release-assets.cjs');
    if(!exerciseSelection(sourceHash(base),changed))return null;
    const pin=sha(JSON.stringify([...changed].sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(pin!=='355867c4a84c72b77d34e1b2496d1798d5a60b27e2e34a61865a33f1cb2552db')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  // Bind the two washer bodies, layout, catalogue and five new media files to their reviewed base.
  if(changed.length===6 && [...changed].sort().join(' ')==='app/[...slug]/page.tsx app/globals.css content/bodies/10640.html content/bodies/8560.html content/pages.json scripts/release-assets.json'){
    const {sha}=require('./check-release-assets.cjs');
    const pin=sha(JSON.stringify([...changed].sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(pin!=='7b64341c17d93429ece123ce424b88ad1a09dc6811afbe531dd284aafaf22f70' ||
       require('./prepare-isolated-release.cjs').sourceHash(base)!=='713d19b43cea1ee60c14adb115b9c075761d631cafc292575946623666c05326')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  // Reviewed refrigerator dispatcher, scoped styles, carousel and translated bodies.
  if(changed.length===5 && [...changed].sort().join(' ')==='app/[...slug]/page.tsx app/globals.css components/carousel-controls.tsx content/bodies/10719.html content/bodies/8590.html'){
    const {sha}=require('./check-release-assets.cjs');
    const pin=sha(JSON.stringify([...changed].sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(pin!=='7233d8575c3c1df4ef5bb89b13598b75688caedcf8efafa9c8830d65d1d08edd' ||
       require('./prepare-isolated-release.cjs').sourceHash(base)!=='c3befdf51e8361109ca5c3e5ec670cb21b39e0b3f1acb4792df268fecadaed1c')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  // The exact appliance-only rendering branch, carousel and blog index sizing.
  if(changed.length===6 && [...changed].sort().join(' ')==='app/[...slug]/page.tsx app/globals.css components/carousel-controls.tsx content/bodies/10648.html content/bodies/8524.html lib/company-layout.ts'){
    const {sha}=require('./check-release-assets.cjs');
    const pin=sha(JSON.stringify([...changed].sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(pin!=='a9dff1d152a52aa2db6363102826489d80f6f30c06e3e746dcb745db91ea200a' ||
       require('./prepare-isolated-release.cjs').sourceHash(base)!=='c2bcb974aab68b4c863ff80781c34b9124bad60018200f205fc84225c2acf60b')return null;
    return classify([...changed.filter(n=>n.startsWith('content/bodies/')),'content/bodies/3518.html'],stage);
  }
  // Exact reviewed massage chair dispatcher, scoped CSS, two bodies and four new illustrations.
  if(changed.length===5 && changed.includes('content/bodies/10766.html') && changed.includes('scripts/release-assets.json')){
    const {sourceHash,chairSelection}=require('./prepare-isolated-release.cjs');
    const {sha}=require('./check-release-assets.cjs');
    if(!chairSelection(sourceHash(base),changed.filter(n=>n!=='scripts/release-assets.json')))return null;
    const pin=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(pin!=='4e7adff37aa4b69494ee37f1fd66e9c3a4ac74b256389ee97867f16a0a2c5dee')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  // Exact bilingual renovation layout, bodies and one illustration. No caller-supplied routes.
  if(changed.length===6 && changed.includes('content/bodies/8615.html') && changed.includes('scripts/release-assets.json')){
    const {sourceHash,renovationSelection}=require('./prepare-isolated-release.cjs');
    const {sha}=require('./check-release-assets.cjs');
    if(!renovationSelection(sourceHash(base),changed.filter(n=>n!=='scripts/release-assets.json')))return null;
    const pin=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(pin!=='96f7d8935bb0129ef92174961485bf3d34c9c15340ab056f4b6826be2fa48ff2')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  // Exact eight-page accordion fix, including both dispatcher branches.
  if(changed.length===2 && changed.includes('components/accordion-photos.tsx') && changed.includes('app/[...slug]/page.tsx')){
    const {sha}=require('./check-release-assets.cjs');
    const fingerprint=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(fingerprint!=='eb9e07aa6e976fb669d5ced412b129f9561646dd14520c7ee0eacd243577fafa' || require('./prepare-isolated-release.cjs').sourceHash(base)!=='3c7f7eda6a0b54d4a89a3d84e15ea22a7851f2d8dd4d5c83d4527513db708bff')return null;
    return classify(['8395','8042','8515','8570'].map(id=>'content/bodies/'+id+'.html'),stage);
  }
  // 16P: exact reviewed production tree and nine-file directory transition only.
  if(changed.length===9 && changed.includes('components/project-photo-dialog.tsx')){
    const {sha}=require('./check-release-assets.cjs');
    const fingerprint=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(fingerprint!=='4a75ab62b2e0df123c8e248bfb6cf3b964d5479b9951d932ae470726497b6f55' ||
       require('./prepare-isolated-release.cjs').sourceHash(base)!=='7f35216891178620dfb22e922b8652872e1480a4ade83732935e6d031be03bed')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  // 15Q: only the exact reviewed residential dispatcher, styles, two bodies,
  // review selection, contact prompt, catalogue and gate image manifest.
  if(changed.length===8 && changed.includes('content/bodies/12001.html') && changed.includes('content/bodies/9182.html')){
    const {sha}=require('./check-release-assets.cjs');
    const fingerprint=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(fingerprint!=='4dab1b0be9ffcbbef984b90fd2ef1bfc1aaf7dd0129fae67be2cf1ecde92c9f8' ||
       require('./prepare-isolated-release.cjs').sourceHash(base)!=='119f127636388bad43577f5d2401f22cd1a62fb8775febb9b2b85269a4d06925')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  if(!before.has('content/bodies/zh-terms.html') && changed.includes('components/site-footer.tsx') && changed.includes('content/bodies/zh-terms.html')){
    // Pin the entire transition, including the unchanged English branch,
    // dispatcher, new legal catalogue entry and scoped typography.
    const {sha}=require('./check-release-assets.cjs');
    const fingerprint=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(fingerprint!=='95a0ced47fd73b04d7a6ea62adff4986049ba96658f9585c235250ae656a0f0d' ||
       require('./prepare-isolated-release.cjs').sourceHash(base)!=='0f26969a33e65dd5518cb774a4f9bbcbb61bee24a3020a21ce0de9c9134bc6e5')return null;
    const owners=classify(changed.filter(n=>/^content\/(bodies|sections)\//.test(n)),stage);
    return localizedConsumers(JSON.parse(fs.readFileSync(path.join(stage,'content/pages.json'))),owners,'zh');
  }
  // Exact reviewed transition only. Resolve both owners from the catalogues.
  // The manifest pins the four additions. The build gate verifies all bytes.
  if(changed.length===7 && changed.includes('content/bodies/8669.html') && changed.includes('scripts/release-assets.json')){
    const {sourceHash,treadmillSelection}=require('./prepare-isolated-release.cjs');
    const {sha}=require('./check-release-assets.cjs');
    if(!treadmillSelection(sourceHash(base),changed.filter(n=>n!=='scripts/release-assets.json')))return null;
    const fingerprint=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(fingerprint!=='c7253cc69a717ef8439d7592166f77cd14b36e1261d221864959541215d4a178')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  // 14O: bind every runtime byte, including shared files, to this exact parent.
  if(changed.length===8 && changed.includes('content/bodies/9068.html') && changed.includes('app/[...slug]/page.tsx')){
    const {sha}=require('./check-release-assets.cjs');
    const fingerprint=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(fingerprint!=='8c48e75a0ba206dcdff43c081b8f6a786df6fb9152221562c9954cbbc541026b' ||
       require('./prepare-isolated-release.cjs').sourceHash(base)!=='5e20e6553866c549acb61d959e5f44864f21ef3ca4e684b20bf01b76b520a85a')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  if(changed.length===4 && changed.includes('content/bodies/8718.html') && changed.includes('app/[...slug]/page.tsx')){
    const {sourceHash,tableSelection}=require('./prepare-isolated-release.cjs');
    if(!tableSelection(sourceHash(base),changed))return null;
    const {sha}=require('./check-release-assets.cjs');
    const pin=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(pin!=='e2418cb68fb9153a88c890fa62f916d2eb20f81831e62308972618f3b69ff45c')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  // Bind wardrobe and bed releases independently to their exact reviewed inputs.
  if(changed.length===5 && changed.includes('content/bodies/8570.html') && changed.includes('scripts/release-assets.json')){
    const {sha}=require('./check-release-assets.cjs');
    const fingerprint=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(fingerprint!=='d1176b6ac52d9f75a5ad0b580cdfa016691948cd28b78d6a546226eedc00b066' ||
       require('./prepare-isolated-release.cjs').sourceHash(base)!=='5254fb4a15cf6bf92853e0c44693becd512d405a4a468fd785d1c16431083898')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  if(changed.length===6 && changed.includes('content/bodies/8515.html') && changed.includes('scripts/release-assets.json')){
    const {sha}=require('./check-release-assets.cjs');
    const fingerprint=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(fingerprint!=='c9cd820616043323b1e4338e1a4aeb590808eff555d54b021293f9673b07a638' ||
       require('./prepare-isolated-release.cjs').sourceHash(base)!=='b19c508bd9028f0e933129421357a950587bebb516b222a2643299179754b055')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  // Bind the two new pictures via the checked inventory and pin both shared files.
  if(changed.length===5 && changed.includes('content/bodies/8042.html') && changed.includes('scripts/release-assets.json')){
    const {sha}=require('./check-release-assets.cjs');
    const fingerprint=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(fingerprint!=='0ae6bc6948f172942f0069b74d7e3a89825d0011e2930ef24fc795b82b04d966' ||
       require('./prepare-isolated-release.cjs').sourceHash(base)!=='d902326ab76e2255d1cbec28e792a137c7f6eef0a4042417775a62d2e7fe008e')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
  // 13AA exact parent and complete reviewed output including both localised titles.
  if(changed.length===10 && changed.includes('content/bodies/9772.html') && changed.includes('app/[...slug]/page.tsx')){
    const {sha}=require('./check-release-assets.cjs');
    const fingerprint=sha(JSON.stringify(changed.sort().map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(fingerprint!=='1af850eab71a455e9c5c4cc93788fe4ae3cac478ee5630940d668a61c99d99ba' || require('./prepare-isolated-release.cjs').sourceHash(base)!=='0ce5f38380edbb4c8e24fb877ec3bac176db6bde9eed520e283d3accaff6670c')return null;
    return classify(changed.filter(n=>n.startsWith('content/bodies/')),stage);
  }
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
  // the replacement helper. Other shared helper edits require a separate ownership rule.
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
  if(changed.some(n=>sharedFiles.includes(n))){
    const shared=sharedRules(base,stage,changed);
    if(shared){
      if(onlyCss)styleReviews.set(receipt,styleSummary(...[base,stage].map(dir=>fs.readFileSync(path.join(dir,'app/globals.css'),'utf8'))));
      return shared.routes;
    }
    if(changed.some(n=>sharedFiles.includes(n)&&n!=='app/globals.css'))return null;
  }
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
  let serviceRoutes=[];
  if(changed.includes(css)){
    const old=read(base,css),next=read(stage,css);
    // Re-derive ownership from the actual trees, without trusting preparation.
    if(changed.length<=3 && changed.every(n=>n===css||n.startsWith('content/bodies/'))){
      try{
        const parse=require('postcss').parse;
        const original=new Set(parse(old).nodes.map(n=>n.toString()));
        const additions=parse(next).nodes.filter(n=>!original.has(n.toString()));
        const marker=additions.length===1 && wrapper.exec(additions[0].selector)?.[1];
        if(marker && isolatedBlock(old,next,marker)===next){
          const proof=provePair(base,stage,before,after,marker,old);
          if(changed.every(n=>n===css||proof.bodies.includes(n))){
            if(onlyCss)styleReviews.set(receipt,styleSummary(old,next));
            return proof.routes;
          }
        }
      }catch{/* The original classifier independently handles other layouts. */}
    }
    const markers=serviceStyles(old,next);
    if(markers){
      const prior=serviceOwners(base,markers,before),current=serviceOwners(stage,markers,after);
      if(!prior||!current||digest(prior.sort())!==digest(current.sort()))return null;
      serviceRoutes=current;
    }else{
      return null;
    }
    changed.splice(changed.indexOf(css),1);
  }
  // Unknown shared consumers cannot be resolved by crawling every page.
  if(changed.includes(manifest))return null;
  const pricing=changed.indexOf('components/shared-sections.tsx');
  if(pricing!==-1){
    const skeleton=dir=>pricingSkeleton(fs.readFileSync(path.join(dir,changed[pricing]),'utf8'));
    const original=skeleton(base);
    if(!original||original!==skeleton(stage))return null;
    changed[pricing]='content/bodies/4993.html';
  }
  const owners=changed.length?classify(changed,stage):[];
  if(!owners)return null;
  if(serviceRoutes.length)owners.splice(0,owners.length,...[...new Set([...owners,...serviceRoutes])].sort());
  if(owners.length && !serviceRoutes.length && pricing===-1 &&
     changed.every(name=>/^content\/(bodies|sections)\/[a-z0-9-]+\.html$/.test(name) &&
       textOnlySource(read(base,name),read(stage,name))))textReceipts.add(receipt);
  if(onlyCss && serviceRoutes.length)styleReviews.set(receipt,styleSummary(read(base,css),read(stage,css)));
  return owners.length?owners:null;
}

// Deployment only accepts a non-empty scope derived from both source trees.
function requireScope(routes){
  assert(Array.isArray(routes)&&routes.length&&new Set(routes).size===routes.length,
    'No proven affected pages. Isolate the change or add a tested ownership rule before uploading.');
}
const releaseScope=receipt=>scope(receipt);
function priorWardrobe(dir,id){
  const hashes={
    '8570':'cb22cefa6dfc7e260d14fbfe2c322781e283022642b8eb5b6591898b9556cd73',
    '10693':'47c8390b0b4b909067fcf5e585a6846fe63da96aab65d41a6e66c6d25693b9c6'
  };
  return Object.hasOwn(hashes,id) &&
    require('./check-release-assets.cjs').sha(fs.readFileSync(path.join(dir,'content/bodies',id+'.html')))===hashes[id];
}
function verifyPage(doc,route,partner,catalogue=require('../content/pages.json'),dir=path.resolve(__dirname,'..')){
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
  if(en==='/wardrobe-removal/' && priorWardrobe(dir,route===en?'8570':'10693')){
    for(const id of ['furniture-collection-process','quote-checklist','furniture-quote'])
      assert.equal(doc.querySelectorAll('#'+id).length,1,route+' '+id);
    assert.equal(doc.querySelectorAll('main .service-faq details').length,5,route+' original wardrobe FAQs');
  }else if(en==='/wardrobe-removal/'){
    assert.deepEqual(doc.querySelectorAll('main details.clearance-info').map(x=>x.getAttribute('id')),
      ['clearance-fees','quote-checklist','wardrobe-access','wardrobe-moving','wardrobe-alternatives'],route+' wardrobe panels');
    const cards=doc.querySelectorAll('.wardrobe-types .item-card');
    assert.equal(cards.length,4,route+' wardrobe cards');
    for(const card of cards)assert(card.querySelector('img[src="/furniture-disposal/wardrobes.webp"]') && card.querySelector('span')?.text.trim(),route+' wardrobe illustration');
    assert.equal(doc.querySelectorAll('#furniture-faq details').length,4,route+' wardrobe FAQs');
  }
  if(en==='/outdoor-furniture-removal/' && fs.readFileSync(path.join(dir,'content/bodies',route===en?'8702.html':'10688.html'),'utf8').includes('outdoor-types')){
    assert.deepEqual(doc.querySelectorAll('main details.clearance-info').map(el=>el.getAttribute('id')||''),
      ['clearance-fees','quote-checklist','','','','','outdoor-alternatives'],route+' outdoor panels');
    assert.equal(doc.querySelectorAll('.outdoor-types .item-card img').length,4,route+' outdoor photos');
    assert.equal(doc.querySelectorAll('#after-collection .furniture-routes > div').length,3,route+' recycling cards');
    assert.equal(doc.querySelectorAll('main .service-faq details').length,5,route+' outdoor FAQs');
  }
  if(en==='/table-desk-removal/' && fs.readFileSync(path.join(dir,'content/bodies',route===en?'8718.html':'10700.html'),'utf8').includes('class="service-detail table-types"')){
    const panels=doc.querySelectorAll('main details.clearance-info');
    assert.deepEqual(panels.map(el=>el.getAttribute('id')||''),['clearance-fees','quote-checklist','','table-access','table-commercial','table-alternatives'],route+' table panels');
    assert.equal(doc.querySelectorAll('.table-types .item-card img').length,4,route+' table photos');
    assert.equal(doc.querySelectorAll('#after-collection .furniture-routes > div').length,3,route+' recycling cards');
    assert.equal(doc.querySelectorAll('#furniture-faq details').length,5,route+' table FAQs');
  }
  if(en==='/bed-removal/'){
    assert.deepEqual(doc.querySelectorAll('main details.clearance-info').map(x=>x.getAttribute('id')),
      ['clearance-fees','bed-quote-info','bed-special','bed-fittings','bed-moving','bed-alternatives'],route+' bed panels');
    const cards=doc.querySelectorAll('.bed-types .item-card');
    assert.equal(cards.length,4,route+' bed cards');
    for(const card of cards)assert(card.querySelector('img[src="/furniture-disposal/bed-frames.webp"]') && card.querySelector('span')?.text.trim(),route+' bed illustration');
    assert.equal(doc.querySelectorAll('#furniture-faq details').length,4,route+' bed FAQs');
  }
  if(en==='/mattress-disposal/' && doc.querySelector('.mattress-types')){
    assert.deepEqual(doc.querySelectorAll('main details.clearance-info').map(x=>x.getAttribute('id')),
      ['clearance-fees','mattress-special','mattress-frame','mattress-pests','mattress-bulk-arrangements','disposal-methods'],route+' mattress panels');
    assert.equal(doc.querySelectorAll('.mattress-types .item-card img[src="/furniture-disposal/mattress-materials.webp"]').length,4,route+' mattress cards');
    assert.equal(doc.querySelectorAll('.mattress-access img[src="/moving/mattress-lift.webp"]').length,1,route+' mattress handling');
    assert.equal(doc.querySelectorAll('#furniture-faq details').length,5,route+' mattress FAQs');
  }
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
  // Five pages cite the recycling contractor separately from Speedy Move.
  const contractor=en==='/washer-dryer-removal/'||en==='/refrigerator-removal/'||route==='/zh/香港十大最大垃圾處理場/';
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
  await require('./check-build.cjs').buildGate(receipt.stage,receipt.rollbackFolder);
  const result=await require('./check-release-origin.cjs').audit(prod,receipt.stage,routes,receipt.rollbackFolder);
  assert.equal(digest(result),record.verification.pageHash,'Live pages changed since promotion');
  return true;
}
module.exports={isolateServicePair,sharedChecks,checkSharedUI,styleReview:r=>styleReviews.get(r),footerLinks,priorWardrobe,localizedConsumers,requireScope,textOnlySource,isTextReceipt:r=>textReceipts.has(r),matchesPair,classify,scope,releaseScope,componentStyles,replacements,verifyPage,verifyHome,verifyFocused,verifySitemapPaths};
