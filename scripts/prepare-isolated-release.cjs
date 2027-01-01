const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {files,sha,checkRelease:check,root} = require('./check-release-assets.cjs');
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

function mattressOverlay(base,stage) {
  const css='app/globals.css',page='app/[...slug]/page.tsx';
  const read=(dir,n)=>fs.readFileSync(path.join(dir,n),'utf8');
  const draft=read(stage,css),marker='article.service-page:has(.sofa-types) {';
  const start=draft.indexOf('article.service-page:has(.mattress-types) {'),end=draft.indexOf(marker);
  const prev=read(base,page),flag=prev.match(/^  const isMattress = .*;\r?\n/m)?.[0];
  if(start<0 || end<=start || !flag || !read(stage,page).includes(flag+'  const serviceClass = isSofa || isMattress') ||
     !read(stage,page).includes('    if (isSofa || isMattress) {') || !draft.includes('.mattress-price) [data-shared="contact-info"]'))throw Error('Mattress overlay drift');
  // Keep the verified navigation, other service dispatch and article styles.
  return {
    [css]:read(base,css).replace('.appliance-ovens, .sofa-types) [data-shared="contact-info"]','.appliance-ovens, .sofa-types, .mattress-price) [data-shared="contact-info"]')
      .replace(marker,()=>draft.slice(start,end)+marker),
    [page]:prev.replace(flag,'').replace('  const serviceClass = isSofa ?',flag+'  const serviceClass = isSofa || isMattress\n    ?')
      .replace('    if (isSofa) {','    if (isSofa || isMattress) {')
  };
}
// This transition uses the reviewed production renderer, never the other
// unpublished service branches in the workspace template or stylesheet.
const treadmillParent='7d6636a6028bb33e6cb6a0de01f50f7cddc87d1edd5324bd72cd1f607160f4c8';
const treadmillFiles=['app/[...slug]/page.tsx','app/globals.css','components/homepage-contact.tsx',
  'components/imported-body.tsx','content/bodies/10730.html','content/bodies/8669.html'];
function treadmillSelection(parentHash,changes){
  return parentHash===treadmillParent && JSON.stringify([...changes].sort())===JSON.stringify(treadmillFiles);
}
function treadmillOverlay(base,stage){
  const [page,css]=treadmillFiles;
  const read=(dir,file)=>fs.readFileSync(path.join(dir,file),'utf8');
  const draft=read(stage,page),prior=read(base,page);
  const flag=draft.match(/^  const isTreadmill = .*;$/gm);
  const blocks=read(stage,css).match(/^article.service-page:has\(\.treadmill-types\) \{[^]+?\n\}/gm);
  if(flag?.length!==1 || blocks?.length!==1 || !draft.includes('    if (useItemLayout) {') ||
      !draft.includes('isBed || isTreadmill;'))throw Error('Treadmill layout drift');
  return {
    [page]:prior.replace('  const serviceClass = isSofa || isMattress || isBed',()=>
      flag[0]+'\n  const useItemLayout = isSofa || isMattress || isBed || isTreadmill;\n  const serviceClass = useItemLayout')
      .replace('    if (isSofa || isMattress || isBed) {','    if (useItemLayout) {'),
    [css]:read(base,css)+'\n'+blocks[0]+'\n'
  };
}
const exerciseParent='a7ce167ef494c08472d6611445b1763b950d21b66d670cc8a81176537eff3d56';
const exerciseFiles=['app/[...slug]/page.tsx','app/globals.css','content/bodies/10735.html',
  'content/bodies/8627.html','content/pages.json','scripts/disposal-category-changes.json'];
const exerciseRoutes=['/exercise-equipment-removal/','/zh/棄置健身器材/'];
function exerciseSelection(parentHash,changes){
  return parentHash===exerciseParent && JSON.stringify([...changes].sort())===JSON.stringify([...exerciseFiles].sort());
}
function exerciseOverlay(base,stage){
  const [page,css,,,catalogue,inventory]=exerciseFiles;
  const read=(dir,file)=>fs.readFileSync(path.join(dir,file),'utf8').replaceAll('\r','');
  const prior=read(base,page),draft=read(stage,page);
  const flag=draft.match(/^  const isExerciseEquipment = .*;$/gm);
  const layout=prior.match(/^  const useItemLayout = .*;$/m)?.[0];
  const blocks=read(stage,css).match(/^article\.service-page:has\(\.exercise-types\) \{[^]+?\n\}/gm);
  if(flag?.length!==1 || !layout || blocks?.length!==1 || prior.includes('isExerciseEquipment') ||
      read(base,css).includes('.exercise-types') ||
      !/^  const useItemLayout = .*isExerciseEquipment.*;$/m.test(draft) ||
      !prior.includes('  const isTreadmill = page.path === "/treadmill-removal/" || page.path === "/zh/棄置跑步機/";\n'))
    throw Error('Exercise equipment layout drift');
  const pages=JSON.parse(read(base,catalogue)),nextPages=JSON.parse(read(stage,catalogue));
  const hashes=JSON.parse(read(base,inventory)),nextHashes=JSON.parse(read(stage,inventory));
  for(const route of exerciseRoutes){
    const target=pages.find(p=>p.path===route),source=nextPages.find(p=>p.path===route);
    if(!target||!source||!nextHashes[route])throw Error('Missing exercise catalogue '+route);
    if(route.startsWith('/zh/'))Object.assign(target,{seoTitle:source.seoTitle,description:source.description});
    hashes[route]=nextHashes[route];
  }
  return {
    [page]:prior.replace('  const isTreadmill = page.path === "/treadmill-removal/" || page.path === "/zh/棄置跑步機/";\n',
      line=>line+flag[0]+'\n').replace(layout,layout.replace(/;$/, ' || isExerciseEquipment;')),
    [css]:read(base,css).trimEnd()+'\n\n'+blocks[0]+'\n',
    [catalogue]:JSON.stringify(pages,null,2)+'\n',
    [inventory]:JSON.stringify(hashes,null,2)+'\n'
  };
}
function wardrobeOverlay(base){
  const read=f=>fs.readFileSync(path.join(base,f),'utf8');
  const page='app/[...slug]/page.tsx',css='app/globals.css';
  const src=read(page),flag=src.match(/^  const isWardrobe = .*;/m)[0];
  const layout=src.replace(flag+'\n','').replace('  const useItemLayout = ',flag+'\n  const useItemLayout = isWardrobe || ');
  const styles=read(css)
    .replace(':has(.bed-price) [data-shared="contact-info"]',':has(.bed-price, .wardrobe-price) [data-shared="contact-info"]')
    .replaceAll('article.service-page:has(.bed-types) {','article.service-page:has(.bed-types, .wardrobe-types) {')
    .replace('  .bed-tiles {','  @media (max-width: 350px) {\n    .wardrobe-tiles .item-card span { inset-inline: .5rem; }\n  }\n  .bed-tiles, .wardrobe-tiles {')
    .replace('&.bedroom-clearance {','&.bedroom-clearance, &.wardrobe-fitted {')
    .replace('  .bed-types {','  .bed-types, .wardrobe-types {');
  return {[page]:layout,[css]:styles};
}
async function validateBase(base,lock,mattress,bed,treadmill,wardrobe) {
  // Validate the pinned production inventory before adding approved homepage assets.
  const additions = [];
  const oldManifest = path.join(base,'scripts/release-assets.json');
  if (fs.existsSync(oldManifest) && lock.assetHash && sha(fs.readFileSync(oldManifest))===lock.assetHash) {
    const previous = JSON.parse(fs.readFileSync(oldManifest,'utf8'));
    const expected = require('./release-assets.json');
    const approved = new Set(["dm-serif-display-OFL.txt","dm-serif-display-italic.ttf","hkct-business-awards-2024.png","speedy-hero-tc-bold.woff2","swei-marker-OFL.txt"]);
    if(wardrobe)approved.add('furniture-disposal/wardrobes.webp');
    if(bed)approved.add('furniture-disposal/bed-frames.webp');
    if(treadmill)for(const name of ['commercial','folding','non-folding','walking-pad'])
      approved.add('treadmill-removal/'+name+'.webp');
    if(mattress){
      approved.add('furniture-disposal/mattress-materials.webp');
      approved.add('moving/mattress-lift.webp');
    }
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
      await require('./check-release-assets.cjs').validateRelease(lock.folder,previous);
      await check(base);
      console.log('Reviewed same-path photo replacements',photos);
    }else{
      require('node:assert/strict').deepEqual(previous,retained,'Unapproved asset inventory transition');
      await require('./check-release-assets.cjs').validateRelease(base,previous);
    }
  } else {
    await check(base);
  }
  return additions;
}

// 13AA preserves the production dispatcher and navigation for every other route.
function isolateHousing(base,stage) {
  const read=(d,n)=>fs.readFileSync(path.join(d,n),'utf8');
  const page='app/[...slug]/page.tsx',nav='components/residential-navigation.tsx';
  const prev=read(base,page),next=read(stage,page);
  const cut=(s,k)=>{if(!s.includes(k))throw Error('Missing housing boundary');return s.indexOf(k)};
  const block=next.slice(cut(next,'  const housing = page.path'),cut(next,'  const serviceTemplates =')).replace('if (housing || page.path === "/unauthorized-structure-demolition/" || page.path === "/zh/清拆僭建物/")','if (housing)').replace('<ResidentialNavigation />','<HousingNavigation />');
  const at=cut(prev,'  if (page.path === "/unauthorized-structure-demolition/"');
  const source=(prev.slice(0,at)+block+prev.slice(at)).replace('import { ResidentialNavigation }','import { ResidentialNavigation, HousingNavigation }');
  const client=read(stage,nav);
  return {[page]:source,[nav]:read(base,nav)+'\n'+client.slice(cut(client,'export function ResidentialNavigation')).replace('export function ResidentialNavigation','export function HousingNavigation')};
}
function isolatePricing(base,stage) {
  const read=(dir,file)=>fs.readFileSync(path.join(dir,file),'utf8');
  const page='app/[...slug]/page.tsx',catalogue='content/pages.json';
  const draft=read(stage,page),prior=read(base,page);
  const flag=draft.match(/^  const pricing = .*;$/m)[0];
  const block=draft.slice(draft.indexOf('  if (pricing || housing'),draft.indexOf('  const serviceTemplates ='))
    .replace(/^  if .*$/m,'  if (pricing) {')
    .replace(/    const draft = pricing \? \(zh([^]*?)\) : housing \? [^]*?;\n    const url =/,'    const draft = zh$1;\n    const url =')
    .replace('<ResidentialNavigation />','<HousingNavigation />');
  const source=prior.replace('  if (housing) {',()=>flag+'\n'+block+'  if (housing) {');
  const pages=JSON.parse(read(base,catalogue)),next=JSON.parse(read(stage,catalogue));
  for(const route of ['/demolition-prices/','/zh/清拆價錢/']){
    pages.find(p=>p.path===route).description=next.find(p=>p.path===route).description;
  }
  const contact='components/homepage-contact.tsx';
  const contactSource=read(stage,contact).replace('itemQuoteUrl, ','').replace('itemQuoteUrl?: string; ','').replace('(itemQuoteUrl ?? site.whatsapp)','site.whatsapp');
  return {[contact]:contactSource,[page]:source,[catalogue]:JSON.stringify(pages,null,2)+'\n'};
}
function termsOverlay(base,stage){
  const read=(dir,name)=>fs.readFileSync(path.join(dir,name),'utf8');
  const out={},zh='/zh/條款及細則/';
  function insert(file,needle,addition){
    const original=read(base,file);
    if(original.split(needle).length!==2||!read(stage,file).includes(addition+needle))
      throw Error('Terms overlay drift: '+file);
    out[file]=original.replace(needle,addition+needle);
  }
  insert('app/[...slug]/page.tsx','page.path === "/zh/關於我們/" || page.path === "/zh/常見問題/"','page.path === "'+zh+'" || ');
  const css='app/globals.css',block=read(stage,css).match(/\.terms-copy:lang\(zh\) :is\(p, li, td\) \{[^}]+\}\s+\.terms-copy \.terms-sentence \{[^}]+\}\s+/)?.[0];
  if(!block)throw Error('Missing terms styles');
  insert(css,'article.service-page .service-detail.terms-copy > h2 {',block);
  const pages='content/pages.json',rows=JSON.parse(read(base,pages)),entry=JSON.parse(read(stage,pages)).find(p=>p.path===zh);
  if(!entry||rows.some(p=>p.path===zh))throw Error('Unexpected terms catalogue');
  rows.splice(rows.findIndex(p=>p.path==='/terms-conditions/'),0,entry);
  out[pages]=JSON.stringify(rows,null,2)+'\n';
  for(const id of ['10677','10754']){
    const file='content/bodies/'+id+'.html';
    out[file]=read(base,file).replace(/href="\/terms-conditions\/(#cancellations)?"(?: hreflang="en")?>([^<]+)（英文）/g,
      (_,fragment,label)=>'href="'+zh+(fragment||'')+'">'+label);
    if(!read(stage,file).includes('href="'+zh))throw Error('Missing terms link');
  }
  return out;
}
// 15M: isolate the residential branch and its two metadata records.
const renovationFiles=['app/[...slug]/page.tsx','app/globals.css','components/imported-body.tsx','content/bodies/10707.html','content/bodies/8615.html'];
const renovationPhoto='collection-photos/renovation-examples.webp';
const tableFiles=['app/[...slug]/page.tsx','app/globals.css','content/bodies/10700.html','content/bodies/8718.html'];
function tableSelection(parentHash,changes){
  return parentHash==='3f4d53a27d603c32d745b9054fd152de7cd4cec225ee0c2bc0e20277c61d9265' &&
    JSON.stringify([...changes].sort())===JSON.stringify(tableFiles);
}
function tableOverlay(base,stage){
  const [page,css]=tableFiles;
  const read=(dir,n)=>fs.readFileSync(path.join(dir,n),'utf8');
  const old=read(base,page),source=read(stage,page);
  const line=old.match(/^  const isTable = .*\n/m)[0];
  const target=old.replace(line,'').replace('  const accordionPhotos = (isWardrobe',line+'  const accordionPhotos = (isTable || isWardrobe')
    .replace('const useItemLayout = isWardrobe','const useItemLayout = isTable || isWardrobe');
  if(!source.includes(line+'  const accordionPhotos = (isTable || isWardrobe') ||
     !source.includes('const useItemLayout = isTable || isWardrobe'))throw Error('Missing table layout');
  const blocks=read(stage,css).replace(/\r\n/g,'\n').match(/^article.service-page:has\(\.(?:table-types|sofa-types, \.table-types)\) \{[^]+?\n\}/gm);
  if(blocks?.length!==2)throw Error('Table style selection drift');
  const styles=read(base,css)
    .replaceAll('article.service-page:has(.bed-types, .wardrobe-types) {\n  .chair-row {','article.service-page:has(.bed-types, .wardrobe-types, .table-types) {\n  .chair-row {')
    .replace('&.bedroom-clearance, &.wardrobe-fitted {','&.bedroom-clearance, &.wardrobe-fitted, &.table-commercial {')
    .replace('  .bed-types, .wardrobe-types {','  .bed-types, .wardrobe-types, .table-types {')
    .replace('article.service-page:has(.bed-types, .wardrobe-types) {\n  #after-collection {','article.service-page:has(.bed-types, .wardrobe-types, .table-types) {\n  #after-collection {')
    +'\n'+blocks.join('\n\n').replace(':has(.sofa-types, .table-types)',':has(.table-types)')+'\n';
  return {[page]:target,[css]:styles};
}
function renovationSelection(parentHash,changes){
  return parentHash==='c444f8e96d01a2c03c6ea24f7e9c96b5816839c267756de337af0f35daaf3cbb' &&
    JSON.stringify([...changes].sort())===JSON.stringify(renovationFiles);
}
function renovationOverlay(base,stage){
  const [page,css]=renovationFiles,manifest='scripts/release-assets.json';
  const read=(dir,n)=>fs.readFileSync(path.join(dir,n),'utf8');
  const exactlyOne=(file,re)=>{
    const matches=read(stage,file).match(re);
    if(matches?.length!==1)throw Error('Ambiguous renovation source: '+file);
    return matches[0];
  };
  const flag=exactlyOne(page,/^  const isRenovationWaste = .*;$/gm);
  const prior=read(base,page).match(/^  const useItemLayout = .*;$/gm);
  if(prior?.length!==1 || !/^  const useItemLayout = .* \|\| isRenovationWaste;$/m.test(read(stage,page)))
    throw Error('Unexpected renovation layout');
  const layout=flag+'\n'+prior[0].replace(/;$/,' || isRenovationWaste;');
  const rules=exactlyOne(css,/^article.service-page:has\(\.renovation-types\) \{[^]+?\n\}/gm);
  const entry=exactlyOne(manifest,/^  "collection-photos\/renovation-examples\.webp": .*,$/gm);
  return {
    [page]:read(base,page).replace(/^  const useItemLayout = .*;$/m,()=>layout),
    [css]:read(base,css)+'\n'+rules+'\n',
    [manifest]:read(base,manifest).replace('  "collection-photos/renovation-loading.webp"',key=>entry+'\n'+key)
  };
}

// The gate image is the only addition to this production inventory.
const residentialParent='119f127636388bad43577f5d2401f22cd1a62fb8775febb9b2b85269a4d06925';
const residentialFiles=["app/[...slug]/page.tsx","app/[...slug]/ubw.module.css","components/homepage-contact.tsx","content/bodies/12001.html","content/bodies/9182.html","content/pages.json","lib/gbp-reviews.ts"];
const gatePhoto='demolition/residential-metal-gate.webp';
function residentialOverlay(base,root){
  const [page,css,contact,,,catalogue]=residentialFiles;
  const read=(file,dir=base)=>fs.readFileSync(path.join(dir,file),'utf8');
  const draft=read(page,root),prior=read(page);
  const from=draft.indexOf('  const residential = page.path'),end=draft.indexOf('  const serviceTemplates =',from);
  if(from<0||end<0||!prior.includes('  if (pricing) {'))throw Error('Residential dispatcher boundaries');
  const branch=draft.slice(from,end).replace(/^  if .*$/m,'  if (residential) {')
    .replace(/const draft = residential \? \(zh([^]*?)\) : pricing \? [^]*?;\n    const url =/,'const draft = zh$1;\n    const url =')
    .replace('<ResidentialNavigation />','<HousingNavigation />');
  if(!branch.includes('const draft = zh\n')||!branch.includes('<HousingNavigation />'))throw Error('Unexpected residential draft');
  const pages=JSON.parse(read(catalogue)),next=JSON.parse(read(catalogue,root));
  for(const route of ['/home-demolition/','/zh/住宅清拆/']){
    const {seoTitle,description}=next.find(p=>p.path===route);
    Object.assign(pages.find(p=>p.path===route),{seoTitle,description});
  }
  const inventory='scripts/release-assets.json';
  const entry='  "'+gatePhoto+'": [141330,"7c8003a2541c3ddc80cc28e03d5e5a16fea6b5bd1dd4ac636a8cdf2da241aaae"],\n';
  const manifest=read(inventory).replace('  "demolition/residential-partition.webp"',entry+'  "demolition/residential-partition.webp"');
  if(sha(manifest)!==require('./check-release-assets.cjs').residentialInventory)throw Error('Unexpected residential inventory');
  const contactDraft=read(contact,root);
  const contactSource=read(contact).replace('zh, pricing =','zh, residential = false, pricing =')
    .replace('pricing?: boolean','residential?: boolean; pricing?: boolean')
    .replace('housing || pricing ?', 'housing || pricing || residential ?')
    .replace('{pricing ? <p',()=>contactDraft.match(/\{residential \? <p .*? : pricing \? <p/)[0]);
  if(!read(css,root).replaceAll('&:where(:not(.residential))','&').startsWith(read(css))||!contactSource.includes('residential = false'))throw Error('Unexpected shared style or contact source');
  return {[page]:prior.replace('  if (pricing) {',()=>branch+'  if (pricing) {'),
    [catalogue]:JSON.stringify(pages,null,2)+'\n',[contact]:contactSource,[inventory]:manifest};
}
function photoDispatch(source){
  return source.replace('import { CarouselControls }','import { AccordionPhotos } from "@/components/accordion-photos";\nimport { CarouselControls }')
    .replace('  const useItemLayout =','  const accordionPhotos = (isWardrobe || isSofa || isMattress || isBed) && <AccordionPhotos key={page.path} />;\n  const useItemLayout =')
    .replace(/(^ +<ImportedBody route=\{page.path\} collection=\{isFurnitureDisposal \|\| isAppliance.+\n)( +)/gm,'$1$2{accordionPhotos}\n$2');
}
function applianceBlogFiles(base,stage) {
  const read=(dir,file)=>fs.readFileSync(path.join(dir,file),'utf8');
  const css='app/globals.css',page='app/[...slug]/page.tsx';
  function part(file,pattern){
    const matches=read(stage,file).match(pattern);
    if(matches?.length!==1)throw Error('Ambiguous appliance edit in '+file);
    return matches[0];
  }
  const styles=read(base,css)
    .replace(/^article\.appliance-page \{[\s\S]*?^\}/m,()=>part(css,/^article\.appliance-page \{[\s\S]*?^\}/gm))
    .replace('article.service-page .blog-index .blog-card {',()=>part(css,/^\.blog-index:is\(#furniture-disposal, #junk-removal\)[\s\S]*?^\}/gm)+'\n\narticle.service-page .blog-index .blog-card {');
  const renderer=read(base,page)
    .replace('postCategory, relatedPosts }','postCategory, relatedPosts, selectedBlogCards }')
    .replace(/^  const serviceBody = .*;$/m,()=>part(page,/^  const serviceContent = isAppliance[\s\S]*?^  const serviceBody = .*;$/gm));
  return {[css]:styles,[page]:renderer};
}

const directoryParent='7f35216891178620dfb22e922b8652872e1480a4ade83732935e6d031be03bed';
const directoryFiles=["app/[...slug]/page.tsx","app/[...slug]/ubw.module.css","components/homepage-contact.tsx","components/project-photo-dialog.tsx","content/bodies/5531.html","content/bodies/6796.html","content/pages.json","lib/gbp-reviews.ts","lib/home-highlights.ts"];
// Preserve production dispatch (including concurrent service releases).
function directoryDispatch(base,stage){
  const file='app/[...slug]/page.tsx';
  const read=dir=>fs.readFileSync(path.join(dir,file),'utf8');
  const live=read(base), local=read(stage);
  const block=local.slice(local.indexOf('  const directory = page.path'),local.indexOf('  const serviceTemplates = new Set'))
    .replace(/  if \(directory \|\| residential [^\n]+/, '  if (directory) {')
    .replace(/const draft = directory \? \(([\s\S]*?)\) : residential \?[\s\S]*?\n    const url = site.whatsapp/, 'const draft = $1;\n    const url = site.whatsapp')
    .replace('<ResidentialNavigation />','<HousingNavigation />');
  if(!block.startsWith('  const directory =') || !block.includes('if (directory) {') ||
    !block.includes('<HousingNavigation />') || !block.includes('const draft = zh')) throw Error('Directory dispatch drift');
  return live.replace('import styles from "./ubw.module.css";', '$&\nimport { ProjectPhotoDialog } from "@/components/project-photo-dialog";')
    .replace('  if (residential) {',()=>block+'  if (residential) {');
}

const chairFiles=['app/[...slug]/page.tsx','app/globals.css','content/bodies/10766.html','content/bodies/10772.html'];
const washerFiles=['app/[...slug]/page.tsx','app/globals.css','content/bodies/10640.html','content/bodies/8560.html','content/pages.json'];
const washerAssets=['built-in.webp','hero.webp','hose-connections.webp','share.jpg','stacked-section.webp'].map(n=>'public/washer-dryer-removal/'+n);
function washerOverlay(base,stage){
  const [page,css,,,catalogue]=washerFiles,inventory='scripts/release-assets.json';
  const read=(dir,file)=>fs.readFileSync(path.join(dir,file),'utf8').replaceAll('\r','');
  const draft=read(stage,page),styles=read(stage,css);
  const block=styles.match(/^article\.service-page\.washer-page \{[^]+?\n\}/gm);
  const flag=draft.match(/^    : isWasher\n    \? "home-copy service-page furniture-subservice clearance-page washer-page"\n/m);
  if(block?.length!==1||!flag||read(base,css).includes('.washer-types'))throw Error('Washer layout drift');
  const layout=read(base,page).replace('    : useItemLayout\n',flag[0]+'    : useItemLayout\n')
    .replace('const serviceContent = isAppliance || isFridge','const serviceContent = isAppliance || isFridge || isWasher')
    .replace('if (useItemLayout || isFridge) {','if (useItemLayout || isFridge || isWasher) {');
  const sheet=read(base,css).replaceAll('.furniture-checklist, .commercial-plan','.furniture-checklist, .washer-types, .commercial-plan')
    .replaceAll(':has(.sofa-types, .fridge-types) #after-collection .furniture-routes',':has(.sofa-types, .fridge-types, .washer-types) #after-collection .furniture-routes');
  const pages=JSON.parse(read(base,catalogue)),next=JSON.parse(read(stage,catalogue));
  for(const route of ['/washer-dryer-removal/','/zh/棄置洗衣機及乾衣機/']){
    const {description,socialImage}=next.find(p=>p.path===route);
    Object.assign(pages.find(p=>p.path===route),{description,socialImage});
  }
  const hashes=JSON.parse(read(base,inventory));
  for(const f of washerAssets){
    const data=fs.readFileSync(path.join(stage,f));
    hashes[f.slice(7)]=[data.length,sha(data)];
  }
  return {[page]:layout,[css]:sheet.trimEnd()+'\n\n'+block[0]+'\n',[catalogue]:JSON.stringify(pages,null,2)+'\n',
    [inventory]:'{\n'+Object.keys(hashes).sort().map(k=>'  '+JSON.stringify(k)+': '+JSON.stringify(hashes[k])).join(',\n')+'\n}\n'};
}
const fridgeFiles=['app/[...slug]/page.tsx','app/globals.css','components/carousel-controls.tsx','content/bodies/10719.html','content/bodies/8590.html'];
function fridgeOverlay(base,stage){
 const [page,css]=fridgeFiles;
 const read=(d,f)=>fs.readFileSync(path.join(d,f),'utf8').replaceAll('\r','');
 const src=read(stage,page),styles=read(stage,css);
 const block=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<i)throw Error('Fridge block missing');return s.slice(i,j)};
 const region=block(src,'  const serviceClass =','  const serviceBody =');
 const old=read(base,page);
 const layout=old.replace(block(old,'  const serviceClass =','  const serviceBody ='),()=>region).replace('if (useItemLayout) {','if (useItemLayout || isFridge) {');
 const extra=['article:is(.appliance-page, .fridge-page) {','article.service-page:has(.bed-types, .wardrobe-types, .table-types, .fridge-types) {','article.service-page.fridge-page {'].map(a=>'article.service-page.fridge-page {'+block(styles,a,'\n}').slice(a.length)+'\n}').join('\n\n');
 const sheet=read(base,css).replaceAll(':has(.sofa-types) #after-collection .furniture-routes',':has(.sofa-types, .fridge-types) #after-collection .furniture-routes');
 return {[page]:layout,[css]:sheet.trimEnd()+'\n\n'+extra+'\n'};
}
const chairParent='1ae174c11f802ff5d7b12774277224d9290e297503ef3741d9b696db32698372';
const chairAssets=['compact','full-body','reclining','zero-gravity'].map(n=>'public/furniture-disposal/massage-chair-'+n+'.webp');
function chairSelection(hash,changes){
  return hash===chairParent && JSON.stringify([...changes].sort())===JSON.stringify(chairFiles);
}
function chairOverlay(base,stage){
  const [page,css]=chairFiles;
  const read=(dir,n)=>fs.readFileSync(path.join(dir,n),'utf8');
  const original=read(base,page);
  const flag=original.match(/^  const isChair = .*;\r?\n/m)?.[0];
  const layout=original.match(/^  const useItemLayout = .*;/m)?.[0];
  const blocks=read(stage,css).match(/^article\.service-page:has\(\.massage-chair-types\) \{[^]+?^\}/gm);
  if(!flag||!layout||blocks?.length!==1||read(base,css).includes('.massage-chair-types'))throw Error('Massage chair layout drift');
  const selected=flag+layout.replace('= isTable','= isChair || isTable');
  if(!read(stage,page).replaceAll('\r','').includes(selected.replaceAll('\r','')))throw Error('Massage chair dispatcher drift');
  return {[page]:original.replace(flag,'').replace(layout,selected),[css]:read(base,css).trimEnd()+'\n\n'+blocks[0].replaceAll('\r','')+'\n'};
}

const outdoorParent='9474d1055cde2fa7e8e77b70918c871f17908895ee0d5a217b58898f55d767b2';
const outdoorFiles=['app/[...slug]/page.tsx','app/globals.css','content/bodies/10688.html','content/bodies/5195.html','content/bodies/6705.html','content/bodies/8702.html'];
function outdoorOverlay(base,stage){
  const [page,css]=outdoorFiles, asset='scripts/release-assets.json';
  const read=(dir,f)=>fs.readFileSync(path.join(dir,f),'utf8');
  const old=read(base,page), line=old.match(/^  const isOutdoor = .*\n/m)[0];
  const dispatch=old.replace(line,'').replace('  const accordionPhotos = (isTable',line+'  const accordionPhotos = (isOutdoor || isTable');
  let styles=read(base,css);
  const draft=read(stage,css).replace(/\r\n/g,'\n');
  for(const [start,from,end] of [
    ['article.clearance-page #commercial-arrangements {','@media (width < 900px) {\n  .clearance-page #restaurant-clearance','  > h2 { margin-top:0; }'],
    ['.clearance-page :is(#clearance-fees, #commercial-quote-details) {','.clearance-page #clearance-fees {\n  margin-top: 1rem;', '  .faq-a { padding-inline: 0; max-width: none; }']
  ]){
    const a=styles.indexOf(start),b=styles.indexOf(end,a),c=draft.indexOf(from),d=draft.indexOf(end,c);
    if(a<0||b<a||c<0||d<c)throw Error('Outdoor style boundaries');
    styles=styles.slice(0,a)+draft.slice(c,d)+styles.slice(b);
  }
  const manifest=read(base,asset).replace(/^  "outdoor-furniture\/recycling.webp".*$/m,'$&\n  "outdoor-furniture/sun-lounger.webp": [88036,"74c91f3888029021ae552f9934c3b42845a6b3451401246d87929698f2a6ae4d"],');
  return {[page]:dispatch,[css]:styles,[asset]:manifest};
}

// Take only the reviewed Junk rules and the English section dispatch from shared sources.
const junkFiles=["app/globals.css","content/bodies/4994.html","content/bodies/6686.html","content/sections/junk-after-collection-zh.html","content/sections/junk-faq-zh.html","content/sections/junk-faq.html","content/sections/junk-items-zh.html","content/sections/junk-items.html","lib/home-layout.ts"];
function junkSelection(parentHash,changes){
  return ['66f2932af47c82531b68fc1ee580f99a4df11a20cde3eaa1f388dee4dfad8bfe','436be6b7b62f00b7faea49d97fdf8c25d310bd0c1c8fa6b0aa8f2f5facc762c0'].includes(parentHash) &&
    JSON.stringify([...changes].sort())===JSON.stringify(junkFiles);
}
function junkOverlay(base,stage){
  const css='app/globals.css',layout='lib/home-layout.ts';
  const read=(d,f)=>fs.readFileSync(path.join(d,f),'utf8');
  const one=(s,re)=>{
    const hits=s.match(re);
    if(hits?.length!==1)throw Error('Junk Removal source boundaries changed');
    return hits[0];
  };
  const rule=/^article\.junk-page:has\(#junk-pricing\) \{[\s\S]*?^\}/gm;
  const original=read(base,css), draft=read(stage,css).replace(/\r\n/g,'\n');
  const award=one(draft,/^article\.junk-page:has\(#junk-pricing\) \.homepage-award figure img \{[\s\S]*?^\}/gm);
  const section='if (["junk-items-zh", "junk-home-comparison-zh"';
  const shared=read(base,layout), updated=section.replace('["junk-items-zh"', '["junk-items", "junk-items-zh"');
  if(shared.split(section).length!==2 || read(stage,layout).split(updated).length!==2)
    throw Error('Junk Removal section dispatch changed');
  return {
    [css]:original.replace(one(original,rule),()=>award+'\n'+one(draft,rule)),
    [layout]:shared.replace(section,updated)
  };
}

async function prepare(base,changes) {
  require('./release-workspace.cjs')();
  const directory=current().sha256===directoryParent && JSON.stringify([...changes].sort())===JSON.stringify(directoryFiles);
  const lock=current();
  const mattress=lock.sha256==='d902326ab76e2255d1cbec28e792a137c7f6eef0a4042417775a62d2e7fe008e' &&
    [...changes].sort().join(' ')==='app/[...slug]/page.tsx app/globals.css content/bodies/10704.html content/bodies/8042.html';
  const bed=lock.sha256==='b19c508bd9028f0e933129421357a950587bebb516b222a2643299179754b055' &&
    [...changes].sort().join(' ')==='app/[...slug]/page.tsx app/globals.css content/bodies/10697.html content/bodies/8515.html lib/home-layout.ts';
  const wardrobe=lock.sha256==='5254fb4a15cf6bf92853e0c44693becd512d405a4a468fd785d1c16431083898' &&
    [...changes].sort().join(' ')==='app/[...slug]/page.tsx app/globals.css content/bodies/10693.html content/bodies/8570.html';
  const treadmill=treadmillSelection(lock.sha256,changes);
  const exercise=exerciseSelection(lock.sha256,changes);
  const terms=changes.includes('content/bodies/zh-terms.html') && changes.includes('components/site-footer.tsx') &&
    lock.sha256==='0f26969a33e65dd5518cb774a4f9bbcbb61bee24a3020a21ce0de9c9134bc6e5';
  const residential=lock.sha256===residentialParent &&
    JSON.stringify([...changes].sort())===JSON.stringify(residentialFiles);
  const outdoor=lock.sha256===outdoorParent && JSON.stringify([...changes].sort())===JSON.stringify(outdoorFiles);
  const table=tableSelection(lock.sha256,changes);
  const washer=lock.sha256==='713d19b43cea1ee60c14adb115b9c075761d631cafc292575946623666c05326' && JSON.stringify([...changes].sort())===JSON.stringify(washerFiles);
  const chair=chairSelection(lock.sha256,changes);
  const demoHero=lock.sha256==='9474d1055cde2fa7e8e77b70918c871f17908895ee0d5a217b58898f55d767b2' &&
    [...changes].sort().join(' ')==='content/bodies/5531.html content/bodies/6796.html';
  const renovation=renovationSelection(lock.sha256,changes);
  const applianceTiles=lock.sha256==='c64a34be58e81e26b74c964412ced54b7301d411de9041ba3e35ff8a4113d809' && [...changes].sort().join(' ')==='app/globals.css content/bodies/10648.html content/bodies/8524.html';
  const preserveBase=!renovation && lock.assetHash==='1ffa28d3521d8a702780550a44c56567aa2e4e05521df932fae15647f1c086d8' &&
    changes.length>0 && !residential && !changes.includes('scripts/release-assets.json') &&
    path.resolve(base)===path.resolve(lock.folder);
  const additions=await timed('Validate base assets',async()=>{
    if(washer){
      if(path.resolve(base)!==path.resolve(lock.folder) || sha(fs.readFileSync(path.join(base,'scripts/release-assets.json')))!==lock.assetHash)
        throw Error('Washer parent inventory drift');
      await check(base);
      return washerAssets;
    }
    if(chair){
      const assets=require('./check-release-assets.cjs'),manifest='scripts/release-assets.json';
      if(path.resolve(base)!==path.resolve(lock.folder) ||
         sha(fs.readFileSync(path.join(base,manifest)))!==lock.assetHash ||
         !['b73292e4636be86f211488be3baf75569b6146f0bebd282aaa72bcd350545bc4',
           '60bcbc98849206207c8f052b446595d28213d4cfb8f58fb8275aedf29952bc81'].includes(sha(fs.readFileSync(path.join(root,manifest)))))
        throw Error('Massage chair inventory drift');
      await assets.check(base);
      return chairAssets;
    }
    if(outdoor || table || directory || applianceTiles){
      if(path.resolve(base)!==path.resolve(lock.folder) ||
        lock.assetHash!==(outdoor?'b73292e4636be86f211488be3baf75569b6146f0bebd282aaa72bcd350545bc4':'38e65527752823a70138a0def6f42ccf10f047f3fdec635a2d8439eeb819eec1') ||
        sha(fs.readFileSync(path.join(base,'scripts/release-assets.json')))!==lock.assetHash)throw Error('Table release parent drift');
      await check(base);
      return outdoor?['public/outdoor-furniture/sun-lounger.webp']:[];
    }
    if(renovation){
      if(path.resolve(base)!==path.resolve(lock.folder) ||
        sha(fs.readFileSync(path.join(base,'scripts/release-assets.json')))!==lock.assetHash)
        throw Error('Renovation parent drift');
      await require('./check-release-assets.cjs').check(base);
      return ['public/'+renovationPhoto];
    }
    if(demoHero){
      if(path.resolve(base)!==path.resolve(lock.folder) ||
        lock.assetHash!=='b73292e4636be86f211488be3baf75569b6146f0bebd282aaa72bcd350545bc4' ||
        sha(fs.readFileSync(path.join(base,'scripts/release-assets.json')))!==lock.assetHash)
        throw Error('Demolition hero inventory drift');
      await check(base);
      return [];
    }
    if(residential || preserveBase){
      const inventory=path.join(base,'scripts/release-assets.json');
      if(lock.assetHash!=='1ffa28d3521d8a702780550a44c56567aa2e4e05521df932fae15647f1c086d8' ||
         sha(fs.readFileSync(inventory))!==lock.assetHash)throw Error('Residential parent inventory drift');
      await check(base);
      return residential?['public/'+gatePhoto]:[];
    }
    return validateBase(base,lock,mattress,bed,treadmill,wardrobe);
  });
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
    if(name.startsWith('public/'))require('./check-release-assets.cjs').copyPublic(from,to);
    else fs.copyFileSync(from,to,fs.constants.COPYFILE_EXCL);
    if (!name.startsWith('public/') && !fs.readFileSync(from).equals(fs.readFileSync(to)))
      throw Error('Copy mismatch: '+name);
  }
  if(changes.includes('components/accordion-photos.tsx')){
    const page='app/[...slug]/page.tsx';
    if(lock.sha256!=='3c7f7eda6a0b54d4a89a3d84e15ea22a7851f2d8dd4d5c83d4527513db708bff' || [...changes].sort().join(' ')!==page+' components/accordion-photos.tsx')throw Error('Unexpected photo release inputs');
    fs.writeFileSync(path.join(stage,page),photoDispatch(fs.readFileSync(path.join(base,page),'utf8')));
  }
  if(junkSelection(lock.sha256,changes)){
    for(const [file,body] of Object.entries(junkOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),body);
    require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base}),
      ['/junk-removal/','/zh/清理垃圾/'],'Junk Removal scope drift');
  }
  if(renovation){
    for(const [file,body] of Object.entries(renovationOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),body);
    const pinFile=path.join(stage,'scripts/release-tools.json'),pins=JSON.parse(fs.readFileSync(pinFile));
    pins['scripts/release-assets.json']=sha(fs.readFileSync(path.join(stage,'scripts/release-assets.json')));
    fs.writeFileSync(pinFile,JSON.stringify(pins,null,2)+'\n');
    require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base}),
      ['/renovation-waste-disposal/','/zh/清理裝修廢料/'],'Renovation scope drift');
    await require('./check-release-assets.cjs').check(stage);
  }
  if(outdoor){
    for(const [file,data] of Object.entries(outdoorOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),data);
    const pin=path.join(stage,'scripts/release-tools.json'),pins=JSON.parse(fs.readFileSync(pin));
    pins['scripts/release-assets.json']=sha(fs.readFileSync(path.join(stage,'scripts/release-assets.json')));
    fs.writeFileSync(pin,JSON.stringify(pins,null,2)+'\n');
    require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base})?.slice().sort(),
      ['/furniture-disposal/','/outdoor-furniture-removal/','/zh/戶外傢俬棄置/','/zh/棄置傢俬/'].sort(),'Outdoor release scope drift');
  }
  if(preserveBase || table || directory || applianceTiles || demoHero){
    const asset='scripts/release-assets.json',pins='scripts/release-tools.json';
    fs.copyFileSync(path.join(base,asset),path.join(stage,asset));
    const tools=JSON.parse(fs.readFileSync(path.join(stage,pins)));
    tools[asset]=lock.assetHash;
    fs.writeFileSync(path.join(stage,pins),JSON.stringify(tools,null,2)+'\n');
  }
  if(table){
    for(const [file,body] of Object.entries(tableOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),body);
    require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base}),
      ['/table-desk-removal/','/zh/棄置桌子與書桌/'],'Table and desk scope drift');
  }
  if(directory){
    fs.writeFileSync(path.join(stage,'app/[...slug]/page.tsx'),directoryDispatch(base,stage));
    require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base}),
      ['/demolition-and-restoration/','/zh/清拆服務/'],'Main demolition scope drift');
  }
  if(residential){
    for(const [file,body] of Object.entries(residentialOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),body);
    const toolLock=path.join(stage,'scripts/release-tools.json');
    const pins=JSON.parse(fs.readFileSync(toolLock,'utf8'));
    pins['scripts/release-assets.json']=require('./check-release-assets.cjs').residentialInventory;
    fs.writeFileSync(toolLock,JSON.stringify(pins,null,2)+'\n');
    const reviewed=[...residentialFiles,'scripts/release-assets.json'].sort();
    const digest=sha(JSON.stringify(reviewed.map(n=>[n,sha(fs.readFileSync(path.join(stage,n)))])));
    if(digest!=='4dab1b0be9ffcbbef984b90fd2ef1bfc1aaf7dd0129fae67be2cf1ecde92c9f8')throw Error('Residential package drift '+digest);
  }
  if(terms)for(const [file,body] of Object.entries(termsOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),body);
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
  if (lock.sha256==='0ce5f38380edbb4c8e24fb877ec3bac176db6bde9eed520e283d3accaff6670c' && [...changes].sort().join(' ')==='app/[...slug]/page.tsx app/[...slug]/ubw.module.css components/homepage-contact.tsx components/residential-navigation.tsx content/bodies/12008.html content/bodies/9772.html content/pages.json lib/demolition-schema.ts lib/gbp-reviews.ts lib/home-highlights.ts') {
    for(const [file,data] of Object.entries(isolateHousing(base,stage)))fs.writeFileSync(path.join(stage,file),data);
    const routes=require('./release-scope.cjs').scope({stage,rollbackFolder:base});
    if(JSON.stringify(routes)!==JSON.stringify(['/public-housing-demolition/','/zh/公屋清拆/']))throw Error('13AA scope drift');
  }
  if(mattress){
    for(const [file,data] of Object.entries(mattressOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),data);
    const routes=require('./release-scope.cjs').scope({stage,rollbackFolder:base});
    require('node:assert/strict').deepEqual(routes?.slice().sort(),['/mattress-disposal/','/zh/棄置床褥/'],'Mattress scope drift');
  }
  if(bed){
    // Preserve only the reviewed bed-specific shared changes. Exact output is pinned by scope.
    for(const file of ["app/[...slug]/page.tsx","app/globals.css","lib/home-layout.ts"]) {
      fs.copyFileSync(path.join(parent,'candidate-as9fpX',file),path.join(stage,file));
    }
    const routes=require('./release-scope.cjs').scope({stage,rollbackFolder:base});
    require('node:assert/strict').deepEqual(routes?.slice().sort(),['/bed-removal/','/zh/棄置床架/'],'Bed release scope drift');
  }
  // Isolate only the reviewed desktop washer card rule from the mixed stylesheet.
  if(lock.sha256==='66f2932af47c82531b68fc1ee580f99a4df11a20cde3eaa1f388dee4dfad8bfe' && changes.length===1 && changes[0]==='app/globals.css'){
    const file=path.join(stage,changes[0]),draft=fs.readFileSync(file);
    if(sha(draft)==='2742c4a2d720522b8732116f706a6c0beaa89ff94422b7cb82f3abc9cf9581ee'){
      const block="  @media (min-width: 1024px) {\n    #after-collection .furniture-routes {\n      max-width: 60rem;\n      margin-inline: auto;\n      gap: 1.5rem;\n    }\n  }\n";
      if(!draft.toString().replaceAll('\r','').includes('article.service-page:is(.washer-page, .ac-page) {\n'+block))
        throw Error('Washer recycling styles changed');
      const marker='article.service-page.washer-page {\n';
      const previous=fs.readFileSync(path.join(base,changes[0]),'utf8');
      fs.writeFileSync(file,previous.replace(marker,marker+block));
      require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base}),
        ['/washer-dryer-removal/','/zh/棄置洗衣機及乾衣機/'],'Washer card scope drift');
    }
  }
  // Blog card sizing only, with the reviewed mixed workspace stylesheet.
  if(lock.sha256==='6b710fe7d0fdb10077732a53f531c81f6513a07cf0bb7463e646c3e32ad7a951' && changes.length===1 && changes[0]==='app/globals.css'){
    const css=changes[0],file=path.join(stage,css),draft=fs.readFileSync(file);
    if(require('./check-release-assets.cjs').sha(draft)==='03c4fc9fe7b5e22ea2501865090b1e61b06c7fdcc8ac2218916d46964fc3e352'){
      const selector='.blog-index[data-section] .blog-grid:has(> :only-child) {';
      if(!draft.toString().includes(selector))throw Error('Blog card selector drift');
      fs.writeFileSync(file,fs.readFileSync(path.join(base,css),'utf8').replace('.blog-index:is(#furniture-disposal, #junk-removal) .blog-grid:has(> :only-child) {',selector));
      const routes=require('./release-scope.cjs').scope({stage,rollbackFolder:base});
      require('node:assert/strict').deepEqual(routes,['/blog/','/zh/網誌/'],'Blog scope drift');
    }
  }
  if(applianceTiles){
    const css='app/globals.css',file=path.join(stage,css);
    const old=fs.readFileSync(path.join(base,css),'utf8'),draft=fs.readFileSync(file,'utf8');
    const block=/^article\.appliance-page \{[\s\S]*?^\}/gm;
    const odd='.furniture-tiles .item-card:last-child:nth-child(odd) {';
    if(old.match(block)?.length!==1 || draft.match(block)?.length!==1 || !draft.includes(odd))throw Error('Appliance tile styles drift');
    fs.writeFileSync(file,old.replace(block,()=>draft.match(block)[0]).replace('.furniture-tiles .item-card:last-child {',odd));
    require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base}),
      ['/appliance-removal/','/zh/棄置電器/'],'Appliance tile scope drift');
  }
  // Isolate only the appliance renderer and the two blog card style blocks.
  if(lock.sha256==='c2bcb974aab68b4c863ff80781c34b9124bad60018200f205fc84225c2acf60b' && [...changes].sort().join(' ')==='app/[...slug]/page.tsx app/globals.css components/carousel-controls.tsx content/bodies/10648.html content/bodies/8524.html lib/company-layout.ts'){
    for(const [file,data] of Object.entries(applianceBlogFiles(base,stage)))fs.writeFileSync(path.join(stage,file),data);
    const routes=require('./release-scope.cjs').scope({stage,rollbackFolder:base});
    require('node:assert/strict').deepEqual(routes,['/appliance-removal/','/blog/','/zh/棄置電器/','/zh/網誌/'],'Appliance and blog scope drift');
  }
  // 14O: preserve the verified dispatcher and unrelated catalogue records.
  if (lock.sha256==='5e20e6553866c549acb61d959e5f44864f21ef3ca4e684b20bf01b76b520a85a' &&
      [...changes].sort().join(' ')==='app/[...slug]/page.tsx app/[...slug]/ubw.module.css components/homepage-contact.tsx content/bodies/12006.html content/bodies/9068.html content/pages.json lib/gbp-reviews.ts lib/home-highlights.ts') {
    for(const [file,data] of Object.entries(isolatePricing(base,stage)))fs.writeFileSync(path.join(stage,file),data);
    const routes=require('./release-scope.cjs').scope({stage,rollbackFolder:base});
    require('node:assert/strict').deepEqual(routes?.slice().sort(),['/demolition-prices/','/zh/清拆價錢/'],'Pricing scope drift');
  }
  if(wardrobe){
    for(const [file,data] of Object.entries(wardrobeOverlay(base)))fs.writeFileSync(path.join(stage,file),data);
    require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base}),
      ['/wardrobe-removal/','/zh/棄置衣櫃/'],'Wardrobe scope drift');
  }
  if(treadmill){
    for(const [file,data] of Object.entries(treadmillOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),data);
    require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base}),
      ['/treadmill-removal/','/zh/棄置跑步機/'],'Treadmill scope drift');
  }
  if(exercise){
    for(const [file,data] of Object.entries(exerciseOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),data);
    require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base}),
      ['/exercise-equipment-removal/','/zh/棄置健身器材/'],'Exercise equipment scope drift');
  }
  if(washer){
    for(const [file,data] of Object.entries(washerOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),data);
    const pinFile=path.join(stage,'scripts/release-tools.json'),pins=JSON.parse(fs.readFileSync(pinFile));
    pins['scripts/release-assets.json']=sha(fs.readFileSync(path.join(stage,'scripts/release-assets.json')));
    fs.writeFileSync(pinFile,JSON.stringify(pins,null,2)+'\n');
    require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base}),
      ['/washer-dryer-removal/','/zh/棄置洗衣機及乾衣機/'],'Washer scope drift');
  }
  if(lock.sha256==='c3befdf51e8361109ca5c3e5ec670cb21b39e0b3f1acb4792df268fecadaed1c' && JSON.stringify([...changes].sort())===JSON.stringify(fridgeFiles)){
    for(const [file,data] of Object.entries(fridgeOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),data);
  }
  if(chair){
    for(const [file,data] of Object.entries(chairOverlay(base,stage)))fs.writeFileSync(path.join(stage,file),data);
    const asset='scripts/release-assets.json',manifest=path.join(stage,asset);
    const inventory=fs.readFileSync(manifest,'utf8').replace(/^  "outdoor-furniture\/sun-lounger.webp".*\n/m,'');
    if(sha(inventory)!=='b73292e4636be86f211488be3baf75569b6146f0bebd282aaa72bcd350545bc4')throw Error('Unexpected chair assets');
    fs.writeFileSync(manifest,inventory);
    const pins=path.join(stage,'scripts/release-tools.json');
    fs.writeFileSync(pins,JSON.stringify({...JSON.parse(fs.readFileSync(pins)),[asset]:sha(inventory)},null,2)+'\n');
    await require('./check-release-assets.cjs').check(stage);
    require('node:assert/strict').deepEqual(require('./release-scope.cjs').scope({stage,rollbackFolder:base}),
      ['/massage-chair-disposal/','/zh/棄置按摩椅/'],'Massage chair scope drift');
  }
  if(!treadmill&&!exercise&&!renovation&&!table&&!chair&&!applianceTiles&&!outdoor&&!washer)
    require('./release-scope.cjs').isolateServicePair(base,stage,changes);
  await timed('Verify isolated package',()=>buildGate(stage,lock.folder||base));
  console.log('Isolated folder:',stage,'\nSelected source files:',changes.join(', ')||'(assets only)','\nSource SHA-256:',sourceHash(stage));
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
  const work=()=>timed('Prepare package',()=>prepare(base,args));
  const {stage,ticket}=upload?await require('./release-flow.cjs').prepareUpload(previous,work,args):{stage:await work()};
  await timed('Offline regression evidence',()=>require('./release-tests.cjs').ensure());
  verifyTools(stage);
  const rollbackFolder=previous.folder||path.join(parent,'candidate-3NvzaB');
  const preview=require('./release-scope.cjs').scope({stage,rollbackFolder});
  if(Array.isArray(preview)&&preview.length)console.log('Affected pages ('+preview.length+')',preview.join(', '));
  else {
    const actual=args.filter(f=>!fs.existsSync(path.join(rollbackFolder,f)) ||
      !fs.readFileSync(path.join(stage,f)).equals(fs.readFileSync(path.join(rollbackFolder,f))));
    const why=actual.includes('app/globals.css')?'CSS or combined changes outside proven component ownership':
      actual.length?'Shared, new or unclassified source files':'No eligible page changes or asset-only scope';
    console.warn('No proven focused scope.',why,actual,'No automatic sitewide audit.');
  }
  await timed('Resolve affected pages',()=>require('./release-scope.cjs').requireScope(preview));
  const before=sourceHash(stage);
  await timed('Local affected-page checks',()=>require('./release-preflight.cjs').run(stage,preview));
  if(sourceHash(stage)!==before)throw Error('Isolated source changed during preflight');
  verifyTools(stage);
  if (!upload) return;
  return require('./release-flow.cjs').upload(stage,base,args,previous,ticket);
}
function cli(args){
  if(args[0]!=='--upload')return {action:'prepare',args};
  if(args[1]==='--stage-only')return {action:'stage',args:['--upload',...args.slice(2)]};
  return {action:'session',args:args.slice(args[1]==='--session'?2:1)};
}
module.exports={junkSelection,junkOverlay,chairSelection,tableSelection,termsOverlay,sourceHash,prepare,current,parent,releaseFiles,main,cli,mattressOverlay,treadmillSelection,treadmillOverlay,exerciseSelection,exerciseOverlay,renovationSelection,renovationOverlay};
if(require.main===module)require('./release-workspace.cjs')();
const request=cli(process.argv.slice(2));
if(require.main===module && request.action==='session'){
  verifyTools(root);
  const win=process.platform==='win32';
  const args=['exec','--yes','--package=playwright@1.63.0','--','node','scripts/release-session.cjs','--stage'];
  require('node:child_process').execFileSync(win?'cmd.exe':'npm',win?['/d','/c','npm.cmd',...args]:args,
    {cwd:root,stdio:'inherit',env:{...process.env,SPEEDY_SESSION_INPUT:JSON.stringify(request.args)}});
}else if(require.main===module) report(request.action,()=>main(request.args))
  .catch(e=>{console.error(e.message);process.exitCode=1;});
