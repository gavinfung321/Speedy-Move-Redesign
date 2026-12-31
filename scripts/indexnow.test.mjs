import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canonical,options,select,pending,send,fingerprint,verifySelected} from './indexnow.mjs';
test('explicit selection compares only requested paths and keeps live indexing checks',async t=>{
  const release={url:'https://speedy-move-test.vercel.app'},calls=[];
  let blocked=false,drift=false;
  t.mock.method(global,'fetch',async u=>{
    calls.push(u);
    const reference=u.startsWith(release.url+'/');
    const target=u.replace(release.url,'https://speedy-move.com');
    return new Response('<link rel="canonical" href="'+target+'"><main><h1>'+(drift&&reference?'changed':'live')+'</h1></main>',
      {headers:{'content-type':'text/html','x-robots-tag':reference||blocked?'noindex':'index'}});
  });
  const urls=['/furniture-disposal/','/zh/棄置傢俬/'].map(canonical);
  for(const u of urls)await verifySelected(u,release);
  assert.deepEqual(calls,urls.flatMap(u=>[u,release.url+new URL(u).pathname]));
  blocked=true;
  await assert.rejects(verifySelected(urls[0],release),/Blocked indexing/);
  blocked=false;drift=true;
  await assert.rejects(verifySelected(urls[1],release),/differs from verified/);
});
const url='https://speedy-move.com/moving/', items=[{url,hash:'a'}];
test('only generated review age labels are volatile in both languages',()=>{
  const page='<link rel="canonical" href="'+url+'"><title>Service</title><main><h1>Move</h1>'+
    '<div class="google-person"><strong>Sam</strong><time datetime="2024-06-28T04:43:11.308232Z">2 years ago</time></div>'+
    '<p>Great work</p><a href="/quote/">Quote</a><img src="/photo.webp"><time>2 years ago</time></main>';
  const hash=fingerprint(page,url);
  for(const label of ['3 years ago','1 year ago','5 months ago','6 months ago','2 年前','3 年前','1 個月前','今天'])
    assert.equal(fingerprint(page.replace('2 years ago',label),url),hash);
  for(const word of ['Sam','Great work','Service','Move','/quote/','photo.webp','2024-06-28','<time>2 years ago','2 years ago'])
    assert.notEqual(fingerprint(page.replace(word,word+'!'),url),hash,word);
  assert.notEqual(fingerprint(page.replace('2024-06-28','2024-06-29'),url),hash);
  assert.notEqual(fingerprint(page.replace('</main>','<blockquote>New review</blockquote></main>'),url),hash);
});
test('verified legacy pairs only apply to the last accepted unversioned hash',()=>{
  const pairs=Object.entries(JSON.parse(readFileSync(new URL('./indexnow-legacy.json',import.meta.url),'utf8')));
  assert.equal(pairs.length,84);
  for(const [old,hash] of pairs){
    for(const value of [old,hash]) assert.match(value,/^[a-f0-9]{64}$/);
    const current=[{url,hash,version:2}], prior={status:200,items:[{url,hash:old}]};
    assert.deepEqual(pending(current,[prior]),[]);
    assert.deepEqual(pending(current,[prior,{status:202,items:current}]),[]);
    assert.deepEqual(pending(current,[prior,{status:200,items}]),current);
    assert.deepEqual(pending(items,[prior]),items);
    assert.deepEqual(pending(current,[{status:200,items:[{url,hash:old,version:2}]}]),current);
  }
});
test('explicit submission and release required',()=>{
  assert.equal(options([]).submit,false);
  for(const args of [['--submit'],['--submit','--all'],['--submit','--deployment=dpl_123'],['--submit','--deployment=dpl_123','--dry-run','--all'],['--typo']])
    assert.throws(()=>options(args));
});
test('canonical bilingual URLs and strict sitemap scope',()=>{
  const zh='/zh/'+String.fromCodePoint(0x642c,0x5c4b)+'/';
  assert.equal(canonical(zh),canonical(encodeURI(zh)));
  for(const path of ['https://preview.vercel.app/','http://localhost:3000/','//bad/','/x?y','/%ZZ','/a/../b','/a#b','/%2f'])assert.throws(()=>canonical(path));
  const xml='<urlset><url><loc>'+url+'</loc></url></urlset>';
  const inventory=[{path:'/moving/'},{path:'/category/old/',template:'category'}];
  assert.deepEqual(select(xml,['/moving',url],inventory),[url]);
  assert.throws(()=>select(xml,['/category/old/'],inventory));
  assert.throws(()=>select(xml,[],[...inventory,{path:'/new/'}]));
});
test('page eligibility and content changes',()=>{
  const doc='<link rel="canonical" href="'+url+'"><main><h1>Move</h1></main>';
  assert.notEqual(fingerprint(doc,url),fingerprint(doc.replace('Move','New'),url));
  assert.throws(()=>fingerprint(doc,'https://speedy-move.com/'));
  assert.throws(()=>fingerprint('<meta name="robots" content="noindex">'+doc,url));
});
test('mock batches, pending verification and duplicate protection',async()=>{
  const all=Array.from({length:131},(_,i)=>({url:url+i+'/',hash:'a'})),records=[],sizes=[];
  await send(all,'test',{verify:()=>{},report:()=>{},log:r=>records.push(r),post:async(_,req)=>{
    sizes.push(JSON.parse(req.body).urlList.length);
    return new Response(null,{status:sizes.length===1?200:202});
  }});
  assert.deepEqual(sizes,[100,31]);
  assert.equal(pending(all,records).length,0);
  assert.equal(pending([{...all[0],hash:'b'}],records).length,1);
});
test('stop on mismatch, ambiguous network failure, HTTP errors and rate limit',async()=>{
  for(const status of [0,403,429,500]){
    const records=[];
    await assert.rejects(send(items,'test',{verify:()=>{},log:r=>records.push(r),post:async()=>{
      if(!status)throw Error('timeout');
      return new Response(null,{status,headers:{'retry-after':'60'}});
    }}));
    if(!status||status===429)assert.throws(()=>pending(items,records));
    else assert.deepEqual(pending(items,records),items);
  }
  await assert.rejects(send(items,'test',{verify:()=>{throw Error('wrong deployment')}}),/wrong deployment/);
});
