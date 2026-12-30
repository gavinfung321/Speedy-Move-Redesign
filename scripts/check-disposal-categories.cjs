// Read only. Count referring pages, not duplicate links or shared navigation.
const menus = {
  '/':14, '/furniture-disposal/':4, '/appliance-removal/':4, '/junk-removal/':6
};
const groups = {
  '/furniture-disposal/':['Appliances|電器','Fitness equipment|健身器材','Household items|家居雜物','Electronics|電子產品'],
  '/appliance-removal/':['Furniture|傢俬','Mattresses|床褥','Household Junk|家居雜物','Fitness Equipment|健身器材'],
  '/junk-removal/':['Household items|家居雜物','Furniture|傢俬','Appliances|電器','Renovation waste|裝修廢料','Fitness equipment|健身器材','Electronics|電子產品']
};
const additions = {
  'yard-waste-removal':['trampoline-playset-removal'],
  'outdoor-furniture-removal':['trampoline-playset-removal'],
  'bicycle-removal':['tire-recycling'], 'junk-removal':['tire-recycling'],
  'exercise-equipment-removal':['pool-table-removal'],
  'renovation-waste-disposal':['scrap-metal-disposal','junk-removal'],
  'locations/discovery-bay':['junk-removal','appliance-removal']
};
const count=(r,pairs)=>menus[r.startsWith('/zh/')?pairs[r]:r]||0;
async function audit({origin,parse,pairs,chromium,inventory,fingerprint,baseline}) {
  const gaps=[],failures=[],pages=new Map(),refs=new Map(),targets=new Set(),links=new Set();
  const check=(v,msg)=>{if(!v)failures.push(msg)};
  async function get(p){
    const r=await fetch(origin+p,{redirect:'manual'});
    if(r.status!==200)throw Error(p+' '+r.status);
    return r.text();
  }
  const queue=parse(await get('/sitemap.xml')).querySelectorAll('loc').map(x=>decodeURI(new URL(x.text).pathname));
  check(new Set(queue).size===126,'Sitemap count');
  const family=['/',pairs['/'],...Object.keys(inventory),'/locations/discovery-bay/',pairs['/locations/discovery-bay/']];
  check(new Set(family).size===74,'Disposal family');
  const local=(a,p)=>{
    const url=new URL(a.getAttribute('href'),origin+p);
    return [origin,'https://speedy-move.com'].includes(url.origin)?decodeURI(url.pathname)+url.hash:null;
  };
  let total=0;
  await Promise.all(Array.from({length:5},async()=>{
    while(queue.length){
      const p=queue.pop(),html=await get(p),doc=parse(html),m=doc.querySelector('main');
      const zh=p.startsWith('/zh/'),en=zh?pairs[p]:p,n=count(p,pairs);
      const grids=doc.querySelectorAll('.kind-grid'),details=doc.querySelectorAll('.kind-grid details');
      check(grids.length===Number(n>0)&&details.length===n,p+' grid count');
      pages.set(p,new Set(doc.querySelectorAll('[id]').map(e=>e.id)));
      const destinations=[];
      for(const a of doc.querySelectorAll('a[href]')){
        const href=local(a,p);
        if(!href)continue;
        links.add(href);
        const dest=href.split('#')[0];
        if(a.closest('.kind-grid'))destinations.push(dest);
        if(dest!==p&&a.closest('main')){
          if(!refs.has(dest))refs.set(dest,new Set());
          refs.get(dest).add(p);
        }
      }
      total+=destinations.length;
      if(n===14){
        const f=fingerprint(html);
        for(const field of Object.keys(f))check(f[field]===baseline[p][field],p+' homepage '+field);
        check(new Set(destinations).size===34,p+' catalogue coverage');
        destinations.forEach(x=>targets.add(x));
      }else if(n){
        const labels=details.map(d=>d.querySelector('summary h3')?.text);
        check(labels.every((label,i)=>label===groups[en][i]?.split('|')[+zh]),p+' categories');
        check(new Set(destinations).size===(en==='/furniture-disposal/'?14:n===4?13:27)&&new Set(destinations).size===destinations.length&&
          destinations.every(x=>x!==p&&x.startsWith('/zh/')===zh),p+' duplicate, missing or wrong language');
      }
      if(family.includes(p)&&n!==14){
        const quote=['/appliance-removal/','/furniture-disposal/'].includes(en)?'[data-shared="contact-info"] .cta a[href^="https://wa.me/85298477838?text="]':'#quote-checklist a[href*="wa.me"]';
        check(m.querySelector(quote)&&m.querySelector('details'),p+' quote or FAQs');
        for(const slug of additions[en.slice(1,-1)]||[]){
          const dest='/'+slug+'/';
          check(m.querySelectorAll('a[href]').some(a=>!a.closest('.kind-grid')&&decodeURI(a.getAttribute('href'))===(zh?pairs[dest]:dest)),p+' missing '+slug);
        }
      }
    }
  }));
  check(total===211&&targets.size===68,'Catalogue totals '+total);
  for(const p of targets)check(refs.get(p)?.size>=3&&targets.has(pairs[p]),p+' insufficient contextual links or missing pair');
  for(const href of links){
    const [p,id]=href.split('#');
    if(p.endsWith('.mp4')){
      const res=await fetch(origin+p,{headers:{Range:'bytes=0-15'},redirect:'manual'});
      check(res.ok&&res.headers.get('content-type')?.includes('video/mp4'),p+' video');
      await res.body.cancel();
    }else check(pages.has(p)&&(!id||pages.get(p).has(decodeURIComponent(id))),href+' missing route or fragment');
  }
  console.log(pages.size,'pages',links.size,'internal paths with fragments',total,'grid links',targets.size,'destinations');
  if(failures.length)console.log(failures.slice(0,10));
  const browser=await chromium.launch();
  let views=0;
  try{
    await Promise.all(Array.from({length:4},async()=>{
      const page=await browser.newPage({viewport:{width:390,height:900},reducedMotion:'reduce'});
      await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
      while(family.length){
        const p=family.pop();
        await page.setViewportSize({width:390,height:900});
        await page.goto(origin+p,{waitUntil:'domcontentloaded'});
        await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.kind-grid img')].map(i=>{i.loading='eager';return i.decode()}))});
        for(const width of (count(p,pairs)?[390,435,767,768,1440,320]:[390,768,1440,320])){
          await page.setViewportSize({width,height:900});
          const {errors:issues,gap}=await page.evaluate(n=>{
            const errors=[],q=s=>document.querySelector(s),box=e=>e.getBoundingClientRect();
            if(document.documentElement.scrollWidth>innerWidth+1)errors.push('overflow');
            const hs=[...document.querySelectorAll('main h2')].filter(e=>e.offsetHeight);
            const faq=hs.findIndex(e=>e.parentElement.querySelector('details:not(.kind)')&&/FAQ|常見問題/i.test(e.textContent));
            const grid=q('.kind-grid');
            if(n&&(!grid||grid.querySelectorAll('details').length!==n))errors.push('grid');
            const guide=q('main .blog-card');
            const button=q('main a[href="/faq/"],main a[href="/zh/常見問題/"]');
            const following=button&&hs.find(e=>box(e).top>box(button).top);
            const gap=following?Math.round(box(following).top-box(button).bottom):null;
            if(n!==14&&(!button||gap===null||gap<15||gap>110))errors.push('FAQ gap '+gap);
            if(!n&&following&&!following.closest('#furniture-guides,#quote-checklist,[data-shared^="blog-teaser"]'))errors.push('unexpected section after FAQ '+following.textContent);
            if(grid&&[...grid.querySelectorAll('summary img')].some(i=>!i.naturalWidth))errors.push('missing icons');
            if(guide&&faq>=0){
              const next=hs[faq+1];
              if(!next||box(next).top>=box(guide).bottom||box(next).top<box(hs[faq]).bottom)errors.push('FAQ order');
            }
            if(n && grid){
              const menu=grid.closest('details');
              if(menu)menu.open=true;
              const mobile=innerWidth<768;
              const entries=[...grid.querySelectorAll('details')];
              for(const [i,el] of entries.entries()){
                const s=el.querySelector('summary'),label=s.querySelector('h3');
                const peer=entries[i^1]?.querySelector('summary');
                if(!peer || Math.abs(box(peer).top-box(s).top)>1 || Math.abs(box(s).height-box(peer).height)>1 ||
                   Math.abs(box(peer).left-box(s).left)<box(s).width-1 || box(s).height<44 ||
                   s.scrollWidth>s.clientWidth+1 || label.scrollWidth>label.clientWidth+1)
                  errors.push('category pair '+i);
                s.click();
                const panel=el.querySelector('.kind-body'),ref=mobile?grid:el;
                if(!el.open || grid.querySelectorAll('details[open]').length!==1 ||
                   panel.scrollWidth>panel.clientWidth+1 || box(panel).height<1 ||
                   Math.abs(box(panel).left-box(ref).left)>1 || Math.abs(box(panel).right-box(ref).right)>1 ||
                   box(panel).top<box(s).bottom-1 || document.documentElement.scrollWidth>innerWidth+1)
                  errors.push('category expansion '+i);
              }
              entries.at(-1).open=false;
              if(menu)menu.open=false;
            }
            return {errors,gap};
          },count(p,pairs));
          views++; if(gap!==null)gaps.push(gap);
          if(issues.length)failures.push(p+' '+width+' '+issues);
        }
      }
      await page.close();
    }));
  }finally{await browser.close()}
  console.log('FAQ gap range',Math.min(...gaps),Math.max(...gaps));
  console.log(views,'responsive views',failures.length,'failures');
  if(failures.length)throw Error(failures.slice(0,20).join('\n'));
}
module.exports={count,audit};
