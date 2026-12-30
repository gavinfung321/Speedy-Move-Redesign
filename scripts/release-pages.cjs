const assert = require('node:assert/strict');
const {parse} = require('next/dist/compiled/node-html-parser');
const {sha} = require('./check-release-assets.cjs');
const digest = value=>sha(JSON.stringify(value));
const prod='https://speedy-move.com';

function snapshot(html) {
  const doc=parse(html);
  assert(doc.querySelector('main') && doc.querySelector('title'),'Incomplete page');
  const all=s=>doc.querySelectorAll(s);
  const schema=all('script[type="application/ld+json"]').map(el=>JSON.parse(el.innerHTML));
  const metadata=all('title,meta,link[rel=canonical],link[hreflang]').map(el=>el.outerHTML);
  // Ignore framework payloads and generated bundles. Reviews remain in scope.
  for(const el of all('script,style')) el.remove();
  const body=doc.querySelector('body');
  return {
    metadata:digest(metadata),schema:digest(schema),
    links:digest(all('a[href]').map(el=>[el.getAttribute('href'),el.text])),
    media:digest(all('img,video,source,[style*="url"]').map(el=>el.attributes)),
    copy:digest(body.text.replace(/\s+/g,' ').trim()),
    markup:digest(body.innerHTML)
  };
}
async function pages(origin, routes) {
  const read=async p=>{
    const r=await fetch(origin+p,{redirect:'manual',signal:AbortSignal.timeout(30000)});
    assert.equal(r.status,200,origin+p+' HTTP '+r.status);
    return r.text();
  };
  const paths=routes ? routes.map(encodeURI).sort() : parse(await read('/sitemap.xml')).querySelectorAll('loc').map(el=>{
    const url=new URL(el.text);
    assert.equal(url.origin,prod);
    return url.pathname;
  }).sort();
  assert(paths.length && new Set(paths).size===paths.length,'Empty or duplicate sitemap');
  const results=new Map(), queue=paths.slice();
  await Promise.all(Array.from({length:5},async()=>{
    while(queue.length) {
      const p=queue.pop();
      results.set(p,snapshot(await read(p)));
    }
  }));
  return Object.fromEntries(paths.map(p=>[decodeURI(p),results.get(p)]));
}
function diff(before,after) {
  const changes=[];
  for (const route of [...new Set([...Object.keys(before),...Object.keys(after)])].sort()) {
    const a=before[route]||{}, b=after[route]||{};
    for(const field of Object.keys({...a,...b}).sort())
      if(a[field]!==b[field]) changes.push({route,field,before:a[field]||null,after:b[field]||null});
  }
  return changes;
}
module.exports={digest,snapshot,pages,diff,prod};
