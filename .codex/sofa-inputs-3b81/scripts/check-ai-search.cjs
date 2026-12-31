// Read the rendered site only. No writes, screenshots or external profile visits.
const pages = require('../content/pages.json').filter(p=>p.template!=='category');
const posts = require('../content/blog-posts.json');
const site = 'https://speedy-move.com';
const profiles = ['https://www.facebook.com/SpeedyMoveHK/','https://www.instagram.com/speedymovehk/','https://www.linkedin.com/company/speedymovehk/'];
const business = site+'/#business';
module.exports = async function audit({origin,chromium,parse,pairs,monitorHydration,waitForSiteEffects,checkInventory}) {
  const failures=[], counts={}, assets=new Set(), summary=new Map();
  const check=(ok,msg)=>{if(!ok) failures.push(msg)};
  async function get(path) {
    const r=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(45000)});
    if(r.status!==200) throw Error(path+' HTTP '+r.status);
    return r;
  }
  const urls=parse(await (await get('/sitemap.xml')).text()).querySelectorAll('loc').map(x=>decodeURI(x.text));
  const paths=new Set(pages.map(p=>p.path));
  check(urls.length===paths.size && new Set(urls).size===paths.size && pages.every(p=>urls.includes(site+p.path)),'sitemap inventory');
  const queue=[...pages];
  async function worker(){
    while(queue.length){
      const {path,language,template}=queue.shift(), zh=language==='zh', key=zh?pairs[path]:path;
      const ok=(condition,msg)=>check(condition,path+' '+msg);
      try {
        const html=await (await get(path)).text(), doc=parse(html);
        checkInventory(doc,html,path);
        const all=q=>doc.querySelectorAll(q), attr=(q,k)=>decodeURI(doc.querySelector(q)?.getAttribute(k)||'');
        const canonical=site+path;
        ok(all('h1').length===1 && attr('html','lang')===language+'-HK','language or H1');
        ok(all('link[rel=canonical]').length===1 && attr('link[rel=canonical]','href')===canonical && attr('meta[property="og:url"]','content')===canonical,'canonical/OG');
        const image=attr('meta[property="og:image"]','content');
        ok(image.startsWith(site+'/'),'social image');
        ok(attr('meta[property="og:locale"]','content')===language+'_HK','OG language');
        ok(all('link[hreflang]').length===(pairs[path]?3:0),'alternate count');
        if(pairs[path]){
          ok(pairs[pairs[path]]===path,'non-reciprocal pair');
          for(const [lang,target] of Object.entries({'en-HK':key,'zh-HK':pairs[key],'x-default':key}))
            ok(attr('link[hreflang="'+lang+'"]','href')===site+target,lang);
        }
        const links=all('a[href]').map(a=>decodeURI(a.getAttribute('href')));
        ok(!links.some(l=>l.startsWith('http://wa.me')||l.startsWith('https://wa.me/+')),'legacy WhatsApp');
        ok(links.includes('tel:+85298477838') && links.includes('mailto:info@speedy-move.com'),'contact');
        for(const href of new Set(links)){
          const dest=href.replace(/^https:\/\/speedy-move\.com\//,'/').split(/[?#]/)[0];
          if(dest.startsWith('/') && dest.endsWith('/')) ok(paths.has(dest),'retired destination '+dest);
        }
        const socials=all('.site-footer .footer-socials a');
        ok(socials.length===3 && profiles.every((href,i)=>socials[i].getAttribute('href')===href && socials[i].getAttribute('target')==='_blank' && socials[i].getAttribute('aria-label') && socials[i].querySelector('svg[aria-hidden=true]')),'social icons');
        const nodes=all('script[type="application/ld+json"]').flatMap(n=>{const j=JSON.parse(n.rawText);return j['@graph']||[j]});
        const of=t=>nodes.filter(n=>[n['@type']].flat().includes(t));
        const generalFaq=key==='/faq/';
        const home=template==='homepage';
        const demo=template==='demolition'||['/demolition-faq/','/demolition-projects/'].includes(key);
        const service=demo?!['/demolition-prices/','/demolition-faq/','/demolition-projects/'].includes(key):['item-service','moving','core-service'].includes(template)||key==='/donation/';
        const pageType=({'/contact/':'ContactPage','/our-story/':'AboutPage','/locations/':'CollectionPage','/blog/':'CollectionPage','/demolition-projects/':'CollectionPage'})[key]||'WebPage';
        const page=of(generalFaq?'FAQPage':pageType);
        ok(page.length===1 && decodeURI(page[0].url)===canonical,'page entity');
        ok(of('Service').length===Number(service),'service count');
        ok(of('BreadcrumbList').length===Number(!home),'breadcrumb count');
        ok(of('BlogPosting').length===Number(template==='article'),'article count');
        require('./check-business-schema.cjs').checkBusiness(nodes,home||service||template==='article',ok,home);
        ok(of('WebSite').length===Number(path==='/'),'website count');
        const text=s=>s.replace(/\s/g,'');
        all('script,style,noscript').forEach(n=>n.remove());
        const visible=text(doc.querySelector('main')?.text||'');
        ok(of('FAQPage').length===Number(home||demo||generalFaq),'FAQ schema count');
        if(generalFaq){
          const entries=all('main .service-faq details'), questions=page[0].mainEntity;
          ok(!of('WebPage').length && decodeURI(page[0]['@id'])===canonical+'#page' &&
            page[0].inLanguage===language+'-HK' && page[0].isPartOf?.['@id']===site+'/#website','FAQ identity');
          ok(entries.length===18 && questions.length===18 && new Set(questions.map(q=>q.name)).size===18,'FAQ inventory');
          entries.forEach((el,i)=>{
            const q=questions[i],answer=q?.acceptedAnswer;
            ok(q?.['@type']==='Question' && answer?.['@type']==='Answer' && text(q.name) && text(answer.text) &&
              text(q.name)===text(el.querySelector('summary').text) &&
              text(answer.text)===text(el.querySelector('.faq-a').text),'FAQ pair '+(i+1));
          });
        }
        for(const n of nodes){
          const type=[n['@type']].flat()[0];
          counts[type]=(counts[type]||0)+1;
          for(const url of [n.image,n.logo,image]) if(url?.startsWith(site+'/')) assets.add(new URL(url).pathname);
          if(type==='LocalBusiness') ok(n['@id']===business && n.telephone==='+85298477838' && n.email==='info@speedy-move.com' && n.logo && !n.foundingDate && !n.openingHours && JSON.stringify(n.sameAs)===JSON.stringify(profiles),'business details');
          if(type==='Service'){
            ok(n.provider?.['@id']===business && decodeURI(n.url)===canonical && !n.aggregateRating && !n.offers,'service provider');
            if(demo) ok(n.description===(zh?'Speedy Move 提供清拆及還原工程報價及協調服務。':'Speedy Move provides quotations and coordination for demolition and reinstatement projects.'),'coordination role');
          }
          if(type==='BlogPosting'){
            ok(n.author?.['@id']===business && n.publisher?.['@id']===business && decodeURI(n.mainEntityOfPage)===canonical && n.image && n.image!==n.author?.image,'article identity/image');
            ok(n.datePublished===posts.find(p=>p.path===path)?.date &&
              /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+08:00$/.test(n.datePublished) &&
              Number.isFinite(Date.parse(n.datePublished)), 'Expected original Hong Kong publication timestamp');
          }
          if(type==='BreadcrumbList') ok(n.itemListElement.every((v,i,l)=>v.position===i+1 && paths.has(decodeURI(v.item).replace(site,'').split('#')[0]) && (i<l.length-1||decodeURI(v.item)===canonical)),'breadcrumb targets');
          if(type==='FAQPage') for(const q of n.mainEntity) ok(visible.includes(text(q.name)) && visible.includes(text(q.acceptedAnswer.text)),'FAQ mismatch '+q.name);
        }
        summary.set(path,[image,...nodes.map(n=>n['@type']).filter(t=>t!=='WebSite').sort()].join('|'));
      } catch(e){ok(false,String(e))}
    }
  }
  await Promise.all(Array.from({length:4},worker));
  for(const [p,q] of Object.entries(pairs)) check(summary.get(p)===summary.get(q),p+' pair metadata/types');
  for(const path of assets) {
    const r=await get(path);
    check(r.headers.get('content-type')?.startsWith('image/'),path+' image response');
    await r.body.cancel();
  }
  console.log('AI audit',summary.size,'pages',assets.size,'images',counts);
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
  try {
    for(const route of ['/','/zh/首頁/']){
      const p=await browser.newPage({viewport:{width:320,height:860}});
      monitorHydration(p);
      await p.goto(origin+route,{waitUntil:'domcontentloaded'});
      await waitForSiteEffects(p);
      await p.evaluate(()=>document.fonts.ready);
      const icons=p.locator('.footer-socials a');
      for(const width of [320,360,375,390,430,431,438,767,768,1024,1440,390]){
        await p.setViewportSize({width,height:860});
        const valid=await icons.evaluateAll(els=>els.length===3 && els.every((el,i)=>{
          const b=el.getBoundingClientRect(),prev=els[i-1]?.getBoundingClientRect();
          return b.width>=44&&b.height>=44&&b.left>=0&&b.right<=innerWidth&&(!prev||prev.right<=b.left&&prev.top===b.top)&&el.closest('footer').scrollWidth<=innerWidth;
        }));
        check(valid,route+' footer geometry '+width);
      }
      for(let i=0;i<3;i++){
        const icon=icons.nth(i);
        await icon.scrollIntoViewIfNeeded();
        await p.mouse.move(0,0);
        await p.waitForTimeout(200);
        check(await icon.evaluate(el=>getComputedStyle(el).color==='rgb(255, 255, 255)' && el.querySelector('svg').getBoundingClientRect().width===24),route+' default icon '+i);
        await icon.hover();
        await p.waitForTimeout(240);
        check(await icon.evaluate(el=>getComputedStyle(el).color==='rgb(251, 186, 37)' && getComputedStyle(el).textDecorationLine==='none'),route+' hover '+i);
        await p.mouse.move(0,0);
        await icon.focus();
        await p.keyboard.press('Shift+Tab');
        await p.keyboard.press('Tab');
        check(await icon.evaluate(el=>el===document.activeElement&&getComputedStyle(el).outlineStyle!=='none'),route+' focus '+i);
      }
      await p.emulateMedia({reducedMotion:'reduce'});
      check(await icons.first().evaluate(el=>parseFloat(getComputedStyle(el).transitionDuration)<=0.001),route+' reduced motion');
      await p.close();
    }
  } finally {await browser.close()}
  console.log('AI audit failures',failures.length);
  if(failures.length)throw Error(failures.slice(0,25).join('\n'));
};
