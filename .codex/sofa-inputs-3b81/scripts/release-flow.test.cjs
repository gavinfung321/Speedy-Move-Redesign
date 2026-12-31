const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {gate,record}=require('./release-flow.cjs');
test('authenticated identity reads are fresh, read-only, pinned to Vercel and fail closed',async()=>{
  const {api}=require('./release-flow.cjs'),prior=process.env.VERCEL_TOKEN;
  process.env.VERCEL_TOKEN='test-only';
  try{
    const url='/v13/deployments/speedy-move.com';
    let calls=0;
    const get=async(endpoint,opts)=>{
      calls++;
      assert.equal(new URL(endpoint).origin,'https://api.vercel.com');
      assert.equal(new URL(endpoint).pathname,url);
      assert.equal(opts.method,'GET');
      assert.equal(opts.redirect,'error');
      assert.equal(opts.cache,'no-store');
      assert.equal(opts.headers.Authorization,'Bearer test-only');
      return Response.json({id:'dpl_'+calls});
    };
    await assert.rejects(api('/v13/deployments/other.example',get));
    await assert.rejects(api(url,async()=>new Response('',{status:403})),/403/);
    assert.equal((await api(url,get)).id,'dpl_1');
    assert.equal((await api(url,get)).id,'dpl_2');
  }finally{if(prior===undefined)delete process.env.VERCEL_TOKEN;else process.env.VERCEL_TOKEN=prior;}
});
test('build-time comparison verifies rollback and only reads inferred routes',async t=>{
  const folder=temporary(t),stage=temporary(t);
  for(const dir of [folder,stage]){
    fs.mkdirSync(path.join(dir,'content/bodies'),{recursive:true});
    for(const file of ['body-index.json','language-pairs.json','pages.json'])
      fs.copyFileSync(path.join(root,'content',file),path.join(dir,'content',file));
    fs.writeFileSync(path.join(dir,'content/bodies/5195.html'),dir);
  }
  const {prepareComparison}=require('./release-flow.cjs');
  const previous={folder,sha256:require('./prepare-isolated-release.cjs').sourceHash(folder)};
  const read=async(origin,routes)=>{assert.equal(origin,prod);return Object.fromEntries(routes.map(p=>[p,{}]));};
  const result=await prepareComparison(stage,previous,read);
  assert.deepEqual(result.routes,['/furniture-disposal/','/zh/棄置傢俬/']);
  await assert.rejects(prepareComparison(stage,previous,async()=>({})),/Incomplete/);
  fs.writeFileSync(path.join(stage,'new.css'),'');
  assert.equal(await prepareComparison(stage,previous,()=>assert.fail('unexpected read')),null);
  fs.writeFileSync(path.join(folder,'new.css'),'');
  await assert.rejects(prepareComparison(stage,previous,read),/Rollback source drift/);
});
test('browser reuse requires a separate explicit review digest, ID and plan',async()=>{
  const {session}=require('./release-session.cjs'),calls=[],run=async args=>calls.push(args);
  const id='dpl_example',digest='a'.repeat(64),plan=path.resolve('plan.json');
  await session(id,run,async()=>'');
  for(const input of [{id,digest},{id:'dpl_other',digest,plan},{id,digest:'',plan}])
    await assert.rejects(session(id,run,async()=>JSON.stringify(input)));
  assert(calls.every(args=>args[0]==='review'));
  await session(id,run,async()=>JSON.stringify({id,digest,plan}));
  assert.deepEqual(calls.at(-1),['promote',id,digest,plan]);
});
test('each identity checkpoint reads the current domain or ID directly',async()=>{
  const {inspect}=require('./release-flow.cjs'),calls=[];
  const get=async endpoint=>{calls.push(endpoint);return {id:'dpl_'+calls.length};};
  assert.equal((await inspect(prod,get)).id,'dpl_1');
  assert.equal((await inspect(prod,get)).id,'dpl_2');
  await inspect('dpl_new',get);
  await assert.rejects(inspect('https://unrelated.example',get));
  assert.deepEqual(calls,['/v13/deployments/speedy-move.com','/v13/deployments/speedy-move.com','/v13/deployments/dpl_new']);
  await assert.rejects(inspect(prod,async()=>({})),/deployment ID/);
});
test('independent reads overlap and both finish before returning a failure',async()=>{
  const {parallel}=require('./release-flow.cjs');
  const order=[];
  await assert.rejects(parallel(async()=>{order.push(1);await Promise.resolve();order.push(3);throw Error('stop');},
    async()=>{order.push(2);await new Promise(resolve=>setImmediate(resolve));order.push(4);}),/stop/);
  assert.deepEqual(order,[1,2,3,4]);
});
test('timing records are separate from approval and report failure without exposing exceptions',async t=>{
  const {report,timed}=require('./release-timing.cjs'),dir=temporary(t);
  assert.equal(await report('review',()=>timed('read',async()=>'dpl_example'),dir),'dpl_example');
  await assert.rejects(report('promote',()=>timed('gate',()=>{throw Error('private');}),dir),/private/);
  const logs=fs.readdirSync(dir).map(file=>JSON.parse(fs.readFileSync(path.join(dir,file))));
  assert.deepEqual(logs.map(x=>x.outcome).sort(),['failed','passed']);
  assert.equal(logs.find(x=>x.action==='review').deployment,'dpl_example');
  assert(logs.every(x=>x.elapsedMs>=0&&x.steps[0].ms>=0));
  assert(!JSON.stringify(logs).includes('private'));
});
test('accept both Vercel JSON formats and reject invalid upload receipts',()=>{
  const {uploaded}=require('./release-flow.cjs');
  const deployment={id:'dpl_new',url:'https://speedy-move-new.vercel.app',readyState:'READY',target:'production'};
  for(const data of [deployment,{deployment}]) assert.deepEqual(uploaded(JSON.stringify(data)),deployment);
  for(const change of [{url:'https://speedy-move.com'},{target:'preview'},{id:null},{readyState:'ERROR'},{error:'failed'}])
    assert.throws(()=>uploaded(JSON.stringify({deployment:{...deployment,...change}})));
  assert.throws(()=>uploaded('bad response'));
});
const {prod,snapshot,diff}=require('./release-pages.cjs');
const {current,releaseFiles}=require('./prepare-isolated-release.cjs');
test('split layouts require a complete migration and preserve unrelated files',()=>{
  const old=['app/layout.tsx','app/page.tsx','app/not-found.tsx'];
  const base=[...old,'public/keep','app/gbp/connect/page.tsx','proxy.ts','app/[...slug]/page.tsx'];
  const moves=['app/site-layout.tsx','app/(home)/layout.tsx','app/(home)/page.tsx',
    'app/[...slug]/layout.tsx','app/[...slug]/not-found.tsx','app/gbp/layout.tsx','proxy.ts','app/[...slug]/page.tsx'];
  assert.deepEqual(releaseFiles(base,new Set()),new Set(base));
  for(const missing of moves)
    assert.throws(()=>releaseFiles(base,new Set(moves.filter(x=>x!==missing))),/layout/);
  const next=releaseFiles(base,new Set(moves));
  assert.deepEqual(next,new Set([...base.slice(3),...moves]));
  assert.deepEqual(releaseFiles(next,new Set(['proxy.ts'])),next);
  for(const name of old) assert.throws(()=>releaseFiles(next,new Set([name])),/layout/);
  assert.throws(()=>releaseFiles(next,new Set(['app/Page.tsx'])),/case/);
  assert.throws(()=>releaseFiles(base.slice(1),new Set(moves)),/layout/);
});
const {verifyTools,overlay}=require('./check-build.cjs');
const {root}=require('./check-release-assets.cjs');
function temporary(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'speedy-flow-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  return dir;
}
test('combined session waits for staging, requires a separate exact approval and stops on failures',async()=>{
  const {workflow}=require('./release-session.cjs');
  const id='dpl_example',digest='2'.repeat(64),plan=path.resolve('plan.json');
  for(const fault of ['stage','review','approval','blank','ok']){
    const calls=[];
    const go=()=>workflow(async()=>{
      if(fault==='stage')throw Error('stage');
      return id;
    },work=>work('browser'),async(args,endpoint)=>{
      assert.equal(endpoint,'browser');
      calls.push(args);
      if(fault==='review')throw Error('review');
    },async()=>fault==='blank'?'':JSON.stringify({id:fault==='approval'?'dpl_other':id,digest,plan}));
    if(['blank','ok'].includes(fault))await go();else await assert.rejects(go());
    assert.deepEqual(calls,fault==='stage'?[]:fault==='ok'?[['review',id],['promote',id,digest,plan]]:[['review',id]]);
  }
});
test('bounded live retries accept only whole pages from the previous baseline and require a fresh alias',async()=>{
  const {verifyPublished}=require('./release-flow.cjs');
  const before={en:{copy:'a',links:'old'},zh:{copy:'b'}},after={en:{copy:'A',links:'new'},zh:{copy:'B'}};
  const mixed={en:before.en,zh:after.zh};
  for(const fault of ['recover','persist','partial','unknown','alias','full','audit','hybrid']){
    let attempts=0,aliases=0;
    const run=()=>verifyPublished(fault==='full'?null:['en','zh'],before,after,async()=>{
      aliases++;
      if(fault==='alias')throw Error('alias drift');
    },async()=>{
      attempts++;
      if(fault==='audit')throw Error('invalid canonical');
      if(fault==='partial')return {en:before.en};
      if(fault==='unknown')return {...mixed,zh:{copy:'unapproved'}};
      if(fault==='hybrid')return {...mixed,en:{copy:'a',links:'new'}};
      return fault==='recover'&&attempts===2?after:mixed;
    },async()=>{});
    if(fault==='recover')assert.deepEqual(await run(),after);else await assert.rejects(run());
    assert.equal(attempts,fault==='recover'?2:fault==='persist'?3:1);
    assert.equal(aliases,fault==='persist'?2:['alias','recover'].includes(fault)?1:0);
  }
});
test('localised service descriptions combine with body edits but no other catalogue fields',t=>{
  const rollbackFolder=temporary(t),stage=temporary(t);
  for(const dir of [rollbackFolder,stage]){
    fs.mkdirSync(path.join(dir,'content/bodies'),{recursive:true});
    for(const name of ['pages','language-pairs','body-index'])
      fs.copyFileSync(path.join(root,'content',name+'.json'),path.join(dir,'content',name+'.json'));
    fs.writeFileSync(path.join(dir,'content/bodies/4994.html'),dir);
  }
  const pages=JSON.parse(fs.readFileSync(path.join(stage,'content/pages.json')));
  const page=pages.find(p=>p.path==='/furniture-disposal/');
  const run=()=>{
    fs.writeFileSync(path.join(stage,'content/pages.json'),JSON.stringify(pages));
    return scope({stage,rollbackFolder});
  };
  page.description='New description';
  assert.deepEqual(run(),['/furniture-disposal/','/zh/棄置傢俬/','/junk-removal/','/zh/清理垃圾/'].sort());
  page.title+=' changed';
  assert.equal(run(),null);
});
test('routine links use source-specific baselines, retain fingerprints and skip unchanged requests',()=>{
  const {planLinks}=require('./check-release-origin.cjs');
  const paths=new Set(['/en/','/zh/','/a/','/b/']);
  const page=(hrefs,label='old')=>snapshot('<html><title>Test</title><body><main>'+
    hrefs.map(h=>'<a href="'+h+'">'+label+'</a>').join('')+'</main></body></html>');
  const old=['/a/','/b/#part','/a/?q=1'];
  const baseline={'/en/':page(old),'/zh/':page(['/a/'])};
  const plan=(en,zh=['/a/'],prior=baseline)=>planLinks(prod,new Map([['/en/',en],['/zh/',zh]]),prior,paths,new Map());
  assert.deepEqual([...plan(old).requests],[]);
  assert.deepEqual([...plan(old).requests],[]); // fresh counts on retry
  assert.deepEqual([...plan(['/a/']).requests],[]); // removal
  assert.notEqual(baseline['/en/'].links,page(['/a/']).links);
  assert.notEqual(baseline['/en/'].links,page(old,'new label').links);
  assert.deepEqual([...plan([...old,'/a/','/a/']).requests],['/a/']);
  assert.deepEqual([...plan(old,['/b/#part']).requests],['/b/']);
  const changed=plan(['/a/','/b/#new','/b/#more','/a/?q=2']);
  assert.deepEqual([...changed.requests],['/b/','/a/?q=2']);
  assert.deepEqual([...changed.targets.get('/b/')],['new','more']);
  for(const fallback of [null,JSON.parse(JSON.stringify(baseline))])
    assert.deepEqual([...plan(old,['/a/'],fallback).requests],['/a/','/b/','/a/?q=1']);
  assert.throws(()=>plan(['/unknown/']),/unknown internal URL/);
  assert.throws(()=>plan(['/a/#%ZZ']),URIError);
});
test('unchanged links still check local anchors and catalogue membership',()=>{
  const {planLinks}=require('./check-release-origin.cjs');
  const baseline={'/':snapshot('<html><title>T</title><body><main><a href="/target/#old">Go</a></main></body></html>')};
  const links=new Map([['/',['/target/#old']]]),paths=new Set(['/target/']);
  const ids=new Map([['/target/',new Set(['old'])]]);
  assert.equal(planLinks(prod,links,baseline,paths,ids).requests.size,0);
  ids.get('/target/').clear();
  assert.throws(()=>planLinks(prod,links,baseline,paths,ids),/missing target/);
  assert.throws(()=>planLinks(prod,links,baseline,new Set(),ids),/unknown internal URL/);
});
test('review and live use the pre-promotion baseline only when its build digest matches',async t=>{
  const {digest}=require('./release-pages.cjs');
  for(const drift of [false,true]){
    const {ops}=simulation(t);
    const pair=['/','/zh/'];
    const prior={'/':{links:'a',copy:'old'},'/zh/':{links:'b'}};
    const next={'/':{links:'a',copy:'new'},'/zh/':{links:'b'}};
    const r={...receipt,comparison:{routes:pair,baseline:drift?'changed':digest(prior)}};
    ops.scope=()=>pair;
    ops.baseline=async()=>prior;
    ops.pages=async()=>next;
    const calls=[];
    ops.audit=async(origin,stage,routes,rollback,baseline)=>{
      calls.push(origin);
      assert.equal(await baseline(),drift?null:prior);
      return next;
    };
    const {token}=await gate(r,undefined,ops);
    await gate(r,token,ops,{'/':['copy']});
    assert.deepEqual(calls,[r.url,prod]);
  }
});
test('text eligibility rejects changes to tags, attributes, comments and executable data',()=>{
  const {textOnlySource}=require('./release-scope.cjs');
  assert(textOnlySource('<h2>Old</h2>','<h2>New longer heading</h2>'));
  assert(textOnlySource('<p>文字</p>','<p>新文字</p>'));
  for(const [a,b] of [
    ['<p>A</p>','<h2>B</h2>'],['<a href="a">A</a>','<a href="b">B</a>'],
    ['<div title="a>b">A</div>','<div title="a>c">B</div>'],
    ['<p>A</p>','<p> </p>'],['<!--a-->','<!--b-->'],
    ['<script>A</script>','<script>B</script>'],['<style>A</style>','<style>B</style>']
  ])assert.equal(textOnlySource(a,b),false);
});
test('reuse requires the exact approved live HTML including scripts and style bundles',()=>{
  const {layoutProof}=require('./release-pages.cjs');
  const {matchesLayout}=require('./check-release-origin.cjs');
  const pair=['/a/','/b/'];
  const page=(css,js)=>snapshot('<html><title>T</title><link rel="stylesheet" href="'+css+'"><body><main>Test</main><script>'+js+'</script></body></html>');
  const data={'/a/':page('a','one'),'/b/':page('b','two')};
  const proof=layoutProof(pair,data);
  assert(matchesLayout(prod,proof,pair,data));
  assert(!matchesLayout(receipt.url,proof,pair,data));
  assert(!matchesLayout(prod,undefined,pair,data));
  for(const other of [page('c','two'),page('b','three'),undefined,{...data['/b/']}]){
    assert(!matchesLayout(prod,proof,pair,{...data,'/b/':other}));
  }
});
test('only verified text-only releases bind successful candidate checks to live verification',async t=>{
  const {digest,layoutProof}=require('./release-pages.cjs');
  const {scope}=require('./release-scope.cjs');
  const stage=temporary(t),rollbackFolder=temporary(t);
  for(const d of [stage,rollbackFolder]){
    fs.mkdirSync(path.join(d,'content/bodies'),{recursive:true});
    for(const f of ['pages','language-pairs','body-index'])
      fs.copyFileSync(path.join(root,'content',f+'.json'),path.join(d,'content',f+'.json'));
    fs.writeFileSync(path.join(d,'content/bodies/4994.html'),d===stage?'<p>New</p>':'<p>Old</p>');
  }
  const page=text=>snapshot('<html><title>T</title><body><main>'+text+'</main></body></html>');
  const route='/junk-removal/',other='/zh/清理垃圾/';
  const before={[route]:page('Old'),[other]:page('same')};
  const r={...receipt,stage,rollbackFolder,comparison:{baseline:digest(before),routes:[route,other]}};
  const {ops}=simulation(t);
  ops.scope=scope;
  ops.baseline=async()=>before;
  let after={...before,[route]:page('<a href="/">New</a>')};
  const proofs=[];
  ops.audit=async(origin,stage,routes,rollback,baseline,proof)=>{proofs.push(proof);return after;};
  ops.pages=async()=>after;
  assert.equal((await gate(r,undefined,ops)).report.textLayout,undefined);
  after={...before,[route]:page('New')};
  const {token,report}=await gate(r,undefined,ops);
  assert.equal(report.textLayout,layoutProof(report.routes,after));
  await gate(r,token,ops,{[route]:['copy','markup']});
  assert.deepEqual(proofs,[undefined,undefined,report.textLayout]);
  fs.writeFileSync(path.join(stage,'content/bodies/4994.html'),'<p class="new">New</p>');
  scope(r);
  assert(!require('./release-scope.cjs').isTextReceipt(r));
});
const receipt={id:'dpl_new',previous:'dpl_old',url:'https://speedy-move-new.vercel.app',projectId:'project',
  stage:'new',rollbackFolder:'old',assetHash:'assets',sha256:'source',changes:['content/test.html']};
function simulation(t) {
  const dir=temporary(t);
  fs.writeFileSync(path.join(dir,'current.json'),JSON.stringify({deployment:'dpl_old'}));
  const state={calls:0,live:false};
  const ops={
    project:()=>receipt.projectId,current:()=>current(dir),assetHash:()=>receipt.assetHash,
    inspect(ref){
      const old=ref===prod && !state.live;
      return {name:'speedy-move',id:old?'dpl_old':'dpl_new',target:'production',projectId:'project',
        readyState:'READY',url:old?'speedy-move-old.vercel.app':'speedy-move-new.vercel.app'};
    },
    stage:()=>{},audit:()=>{},
    pages:origin=>({'/':{copy:origin===prod&&!state.live?'old':'approved'},'/zh/':{links:'original'}}),
    promote(){state.calls++;state.live=true;},
    record:(...args)=>record(dir,...args)
  };
  return {ops,state,dir};
}
test('review has no side effects, verified promotion records the rollback source',async t=>{
  const {ops,state,dir}=simulation(t);
  const {token,report}=await gate(receipt,undefined,ops);
  assert.equal(state.calls,0);
  assert.equal(report.changes.length,1);
  await assert.rejects(gate(receipt,token,ops,{}),/approved routes/);
  assert.equal(state.calls,0);
  await gate(receipt,token,ops,{'/':['copy']});
  assert.equal(state.calls,1);
  assert.equal(current(dir).deployment,receipt.id);
  assert.equal(current(dir).rollbackFolder,'old');
  assert.equal(current(dir).verification.live,'passed');
  assert(fs.existsSync(path.join(dir,'dpl_new.verified.json')));
  await assert.rejects(gate(receipt,token,ops));
  assert.equal(state.calls,1);
});
for(const fault of ['wrong project','preview','failed build','alias moved','bad URL','stale source','inventory drift',
  'candidate audit','wrong approval','unexpected homepage','unexpected Chinese link','late production change',
  'promotion failure','live alias','live checks','live content']) {
  test(fault+' cannot advance the trusted record',async t=>{
    const {ops,state,dir}=simulation(t);
    let {token}=await gate(receipt,undefined,ops);
    const inspect=ops.inspect,pages=ops.pages;
    if(fault==='wrong approval') token='0'.repeat(64);
    ops.inspect=ref=>{
      const info=inspect(ref);
      if(ref!==prod) {
        if(fault==='wrong project') info.projectId='other';
        if(fault==='preview') info.target='preview';
        if(fault==='failed build') info.readyState='ERROR';
        if(fault==='bad URL') info.url='speedy-move-wrong.vercel.app';
      } else if(fault==='alias moved'||(fault==='live alias'&&state.live)) info.id='dpl_other';
      return info;
    };
    if(fault==='stale source') ops.stage=()=>{throw Error(fault);};
    if(fault==='inventory drift') ops.assetHash=()=>'other';
    if(fault==='promotion failure') ops.promote=()=>{throw Error(fault);};
    ops.audit=origin=>{
      if(fault==='candidate audit'||(origin===prod&&fault==='live checks')) throw Error(fault);
      if(fault==='late production change') ops.inspect=()=>({...inspect(prod),id:'dpl_other'});
    };
    ops.pages=origin=>{
      const data=pages(origin);
      if((origin!==prod&&fault==='unexpected homepage')||(state.live&&fault==='live content')) data['/'].copy='other';
      if(origin!==prod&&fault==='unexpected Chinese link') data['/zh/'].links='changed';
      return data;
    };
    await assert.rejects(gate(receipt,token,ops,{'/':['copy']}));
    assert.equal(state.calls,fault.startsWith('live ')?1:0);
    assert.equal(current(dir).deployment,'dpl_old');
    assert(!fs.existsSync(path.join(dir,'dpl_new.verified.json')));
  });
}
test('page fingerprints cover copy, metadata, JSON-LD, media, links, markup and route changes',()=>{
  const html='<html><head><title>title</title><meta name="description" content="original"><script type="application/ld+json">{"name":"schema"}</script></head><body><main><a href="/link/">copy</a><img src="pic.webp"></main></body></html>';
  const a={'/':snapshot(html)};
  for(const [from,field] of Object.entries({original:'metadata',schema:'schema','/link/':'links',copy:'copy','pic.webp':'media','<main>':'markup'}))
    assert(diff(a,{'/':snapshot(html.replace(from,from==='<main>'?'<main class="x">':'different'))}).some(c=>c.field===field),field);
  assert(diff(a,{}).length);
  assert(diff({},a).length);
});
test('missing or edited release scripts cannot pass the tool lock',t=>{
  const dir=temporary(t);
  fs.mkdirSync(path.join(dir,'scripts'));
  for(const name of overlay) fs.copyFileSync(path.join(root,name),path.join(dir,name));
  verifyTools(dir);
  const f=path.join(dir,'scripts/check-release-assets.cjs');
  fs.appendFileSync(f,'// changed');
  assert.throws(()=>verifyTools(dir),/Unapproved/);
  fs.unlinkSync(f);
  assert.throws(()=>verifyTools(dir));
});

test('even a matching review digest cannot authorise an undeclared field or page',async t=>{
  const {ops,state}=simulation(t);
  const {token}=await gate(receipt,undefined,ops);
  for (const plan of [undefined,{'/':['links']},{'/zh/':['copy']},{'/':['copy','metadata']}])
    await assert.rejects(gate(receipt,token,ops,plan),/approved routes/);
  assert.equal(state.calls,0);
});

test('a failed record write retains the last verified deployment',async t=>{
  const {ops,dir}=simulation(t);
  const {token}=await gate(receipt,undefined,ops);
  fs.writeFileSync(path.join(dir,'dpl_new.verified.json'),'existing');
  await assert.rejects(gate(receipt,token,ops,{'/':['copy']}),/EEXIST/);
  assert.equal(current(dir).deployment,'dpl_old');
});

const {classify,scope,verifyHome,verifyPage}=require('./release-scope.cjs');
test('mixed service changes always retain their affected routes and translations',async t=>{
  const {releaseScope}=require('./release-scope.cjs');
  const rollbackFolder=temporary(t),stage=temporary(t),receipt={rollbackFolder,stage};
  const index=require('../content/body-index.json');
  const body=p=>'content/bodies/'+(p==='/'?'4993':index[p].id)+'.html';
  const services=['/','/furniture-disposal/','/junk-removal/','/appliance-removal/'];
  const demolition=['/zh/清拆常見問題/','/zh/工程案例/','/home-demolition/','/zh/清拆僭建物/'];
  for(const dir of [stage,rollbackFolder]){
    fs.mkdirSync(path.join(dir,'content/bodies'),{recursive:true});
    fs.mkdirSync(path.join(dir,'scripts'));
    for(const f of ['content/pages.json','content/body-index.json','content/language-pairs.json','scripts/release-assets.json'])
      fs.copyFileSync(path.join(root,f),path.join(dir,f));
    for(const p of [...services,...demolition])fs.writeFileSync(path.join(dir,body(p)),'<p>Original</p>');
  }
  const pairs=require('../content/language-pairs.json');
  for(const p of services)
    fs.writeFileSync(path.join(stage,body(p)),'<a href="https://wa.me/85298477838">Quote</a>');
  const expected=services.flatMap(p=>[p,pairs[p]]);
  assert.deepEqual(await releaseScope(receipt),expected.sort());
  for(const p of demolition){
    const file=path.join(stage,body(p));
    fs.writeFileSync(file,'<p>Changed</p>');
    assert.deepEqual(await releaseScope(receipt),[...expected,p,pairs[p]].sort());
    fs.copyFileSync(path.join(rollbackFolder,body(p)),file);
  }
  fs.writeFileSync(path.join(stage,'shared.css'),'body{}');
  assert.equal(await releaseScope(receipt),null);
});
test('sitemap membership follows the isolated catalogue without fetching pages',()=>{
  const verify=require('./release-scope.cjs').verifySitemapPaths;
  const list=[{path:'/'},{path:'/zh/'},{path:'/old/',template:'category'}];
  verify(['/zh/','/'],list);
  verify(['/','/zh/','/new/'],[...list,{path:'/new/'}]);
  for(const paths of [[],['/'],['/','/other/'],['/','/zh/','/zh/'],['/','/zh/','/old/']])
    assert.throws(()=>verify(paths,list));
  assert.throws(()=>verify(['/','/zh/'],[...list,list[0]]));
});
test('component styles require unchanged selectors, breakpoints and surrounding CSS',()=>{
  const {componentStyles}=require('./release-scope.cjs');
  const before=fs.readFileSync(path.join(root,'app/globals.css'),'utf8');
  const changed=before.replace(/(\.furniture-tiles \.item-card span \{ line-height: )[\d.]+/,(_,prefix)=>prefix+'1.234')
    .replace(/(\.blog-grid \.blog-card \{\s*position: relative;\s*box-shadow: )[^;]+/,(_,prefix)=>prefix+'0 1px 2px black')
    .replace(/(not\(\.clearance-info\) > summary \{\s*min-height: )[\d.]+rem/,(_,prefix)=>prefix+'3.125rem');
  assert.deepEqual(componentStyles(before,changed),['faq','guides','tiles']);
  for(const unsafe of [changed+'body{color:red}',changed.replace('.furniture-tiles','.other'),
    changed.replace('1.234','url(/new.png)'),changed.replace('3.125rem','3rem; color: red'),
    changed.replace('@media','@supports'),changed+'{'])
    assert.equal(componentStyles(before,unsafe),null);
});

test('only existing same-path service photos qualify, never keys, shared assets or removals',()=>{
  const {replacements}=require('./release-scope.cjs');
  const key='furniture-disposal/project.webp',a={[key]:[10,'a']},b={[key]:[20,'b']};
  assert.deepEqual(replacements(a,b),[key]);
  for(const invalid of [a,{}, {...b,extra:[1,'b']},{'new.jpg':[2,'c']}])
    assert.equal(replacements(a,invalid),null);
  for(const name of ['google742f32473356b21d.html','key.txt','demolition/a.webp','logo.png','junk-removal/../a.jpg'])
    assert.equal(replacements({[name]:[1,'a']},{[name]:[2,'b']}),null);
});

test('rendered consumers include translations, body owners and shared images, with no narrowing input',async t=>{
  const {releaseScope}=require('./release-scope.cjs');
  const stage=temporary(t),rollbackFolder=temporary(t),photo='furniture-disposal/project.webp';
  for(const dir of [stage,rollbackFolder]){
    for(const sub of ['app','scripts','content/bodies'])fs.mkdirSync(path.join(dir,sub),{recursive:true});
    for(const name of ['pages.json','body-index.json','language-pairs.json'])
      fs.copyFileSync(path.join(root,'content',name),path.join(dir,'content',name));
    fs.writeFileSync(path.join(dir,'content/bodies/4994.html'),dir);
    fs.writeFileSync(path.join(dir,'scripts/release-assets.json'),JSON.stringify({[photo]:[1,dir]}));
    fs.writeFileSync(path.join(dir,'app/globals.css'),'.furniture-tiles .item-card span { line-height: '+(dir===stage?'1.23':'1.15')+'; }');
  }
  let missing=false;
  t.mock.method(global,'fetch',async url=>{
    const route=new URL(url).pathname;
    const html=route==='/furniture-disposal/'?'<div class="furniture-tiles"></div>':
      !missing&&route==='/donation/'?'<img src="/'+photo+'">':'';
    return new Response('<link rel="canonical" href="'+prod+route+'"><main>'+html+'</main>');
  });
  const receipt={stage,rollbackFolder,url:'https://speedy-move-test.vercel.app',routes:['/']};
  const pairs=require('../content/language-pairs.json');
  assert.deepEqual(await releaseScope(receipt),['/donation/','/furniture-disposal/','/junk-removal/'].flatMap(p=>[p,pairs[p]]).sort());
  missing=true;
  assert.equal(await releaseScope(receipt),null);
  fs.writeFileSync(path.join(stage,'app/globals.css'),'body { margin: 0; }');
  assert.equal(await releaseScope(receipt),null);
});
const {parse}=require('next/dist/compiled/node-html-parser');
test('known families expand together and unknown changes trigger full review',()=>{
  const junk=['/junk-removal/','/zh/清理垃圾/'];
  assert.deepEqual(classify(['content/bodies/4994.html','content/sections/junk-guides-zh.html']),junk);
  assert.deepEqual(classify(['content/bodies/6705.html']),['/furniture-disposal/','/zh/棄置傢俬/']);
  assert.equal(classify([]),null);
  assert.deepEqual(classify(['content/bodies/4994.html','content/bodies/5195.html']),
    [...junk,'/furniture-disposal/','/zh/棄置傢俬/'].sort());
  for(const other of ['content/bodies/unknown.html','app/globals.css',
    'components/site-header.tsx','content/sections/junk-other.html','content/language-pairs.json',
    'next.config.ts','scripts/release-assets.json','package.json','proxy.ts'])
    assert.equal(classify(['content/bodies/4994.html',other]),null,other);
});
test('actual differences override a misleading receipt',t=>{
  const rollbackFolder=temporary(t),stage=temporary(t);
  for(const folder of [rollbackFolder,stage]){
    fs.mkdirSync(path.join(folder,'content/bodies'),{recursive:true});
    for(const file of ['pages.json','body-index.json','language-pairs.json'])
      fs.copyFileSync(path.join(root,'content',file),path.join(folder,'content',file));
    fs.writeFileSync(path.join(folder,'content/bodies/4994.html'),folder);
  }
  const r={rollbackFolder,stage,changes:['content/bodies/4994.html']};
  assert.deepEqual(scope(r),['/junk-removal/','/zh/清理垃圾/']);
  fs.writeFileSync(path.join(stage,'proxy.ts'),'unexpected');
  assert.equal(scope(r),null);
});
test('root switch must be correct in server HTML before hydration',()=>{
  const doc=(label,href)=>parse('<header><a aria-label="'+label+'" href="'+href+'"></a></header>');
  verifyHome(doc('繁體中文','/zh/首頁/'),'/');
  verifyHome(doc('EN — English','/'),'/zh/首頁/');
  for(const bad of ['/index','/index/','/'])assert.throws(()=>verifyHome(doc('繁體中文',bad),'/'));
  assert.throws(()=>verifyHome(doc('中文','/zh/首頁/'),'/'));
  assert.throws(()=>verifyPage(parse('<main></main>'),'/junk-removal/','/zh/清理垃圾/'));
});
test('focused digest binds scope and validates the published pages before recording',async t=>{
  const {ops,state}=simulation(t);
  const pair=classify(['content/bodies/4994.html']);
  const data=label=>Object.fromEntries(pair.map(p=>[p,{copy:label}]));
  ops.scope=()=>pair;
  ops.audit=async(origin,stage,routes)=>{assert.deepEqual(routes,pair);return data('new')};
  ops.pages=async(origin,routes)=>{assert.deepEqual(routes,pair);return data(origin===prod?'old':'new')};
  const plan=Object.fromEntries(pair.map(p=>[p,['copy']]));
  const {report,token}=await gate(receipt,undefined,ops);
  assert.equal(report.mode,'focused');
  await assert.rejects(gate(receipt,token,ops,{...plan,'/':['copy']}),/approved routes/);
  assert.equal(state.calls,0);
  const release=await gate(receipt,token,ops,plan);
  assert.equal(release.verification.mode,'focused');
  assert.equal(release.verification.pages,2);
});

test('10Q service ownership, paired sections and full review fallbacks',()=>{
  const index=require('../content/body-index.json'),pairs=require('../content/language-pairs.json');
  for(const page of require('../content/pages.json')){
    if(page.language!=='en'||!(['item-service','core-service','moving','demolition'].includes(page.template)||page.path==='/donation/'))continue;
    const routes=[page.path,pairs[page.path]];
    for(const route of routes)assert.deepEqual(classify(['content/bodies/'+index[route].id+'.html']),routes);
  }
  const appliance=['content/bodies/8524.html','content/bodies/10648.html','content/sections/appliance-steps-zh.html'];
  assert.deepEqual(classify(appliance),['/appliance-removal/','/zh/棄置電器/']);
  for(const other of ['content/pages.json','content/body-index.json','components/shared-sections.tsx',
    'app/globals.css','content/sections/unknown.html','scripts/release-assets.json'])
    assert.equal(classify([...appliance,other]),null);
});

test('10Q focused promotion reuses review only with exact page and approval fingerprints',async t=>{
  const pair=classify(['content/bodies/8524.html']);
  const data=value=>Object.fromEntries(pair.map(route=>[route,{copy:value}]));
  const plan=Object.fromEntries(pair.map(route=>[route,['copy']]));
  const {matchesPair}=require('./release-scope.cjs');
  for(const fault of ['none','candidate','baseline','scope','partial','live']){
    const {ops,state,dir}=simulation(t);
    let reviewed=false;
    const audits=[];
    ops.scope=()=>pair;
    ops.audit=async(origin,stage,routes)=>{
      assert.deepEqual(routes,pair);
      audits.push(origin);
      return data(origin===prod&&fault==='live'?'different':'new');
    };
    ops.pages=async(origin,routes)=>{
      assert.deepEqual(routes,pair);
      if(origin===prod)return data(reviewed&&fault==='baseline'?'drift':'old');
      if(fault==='partial')return {[pair[0]]:{copy:'new'}};
      return data(fault==='candidate'?'changed':'new');
    };
    const {token}=await gate(receipt,undefined,ops);
    reviewed=true;
    if(fault==='scope')ops.scope=()=>null;
    if(fault!=='none'){
      await assert.rejects(gate(receipt,token,ops,plan));
      assert.equal(state.calls,fault==='live'?1:0);
      assert.equal(current(dir).deployment,'dpl_old');
      continue;
    }
    const record=await gate(receipt,token,ops,plan);
    assert.deepEqual(audits,[receipt.url,prod]);
    assert.equal(state.calls,1);
    const urls=pair.map(route=>prod+encodeURI(route));
    assert(matchesPair(record,pair,urls));
    assert(!matchesPair(record,pair,[...urls,prod+'/']));
    assert(!matchesPair(record,pair,['https://example.org/appliance-removal/']));
    assert.throws(()=>matchesPair(record,[...pair].reverse(),urls));
    record.verification.live='failed';
    assert.throws(()=>matchesPair(record,pair,urls));
  }
});

test('every published body resolves to exactly its active routes',()=>{
  const pages=require('../content/pages.json').filter(p=>p.template!=='category');
  const index=require('../content/body-index.json'),pairs=require('../content/language-pairs.json');
  const bodies=pages.map(({path})=>'content/bodies/'+(path==='/'?'4993':index[path].id)+'.html');
  assert.equal(pages.length,128);
  assert.equal(pairs['/buildings-department-removal-order-guide/'],'/zh/屋宇署清拆令指南/');
  for(const [i,{path}] of pages.entries()){
    const expected=pairs[path]?[path,pairs[path]].sort():[path];
    assert.deepEqual(classify([bodies[i]]),expected,path);
  }
  assert.equal(classify(bodies),null);
  assert.equal(classify([...bodies].reverse()),null);
  assert.deepEqual(classify(['content/bodies/8767.html','content/bodies/4993.html','content/bodies/5784.html']),
    ['/','/terms-conditions/','/zh/首頁/']);
  for(const other of ['content/blog-posts.json','components/shared-sections.tsx','content/sections/unknown.html','content/bodies/3559.html'])
    assert.equal(classify([bodies[0],other]),null);
});

test('new article pairs include blog navigation and reject unrelated changes',t=>{
  const stage=temporary(t),rollbackFolder=temporary(t);
  const fresh=['/new-guide/','/zh/新指南/'];
  for(const dir of [stage,rollbackFolder]){
    fs.mkdirSync(path.join(dir,'content/bodies'),{recursive:true});
    const save=(name,value)=>fs.writeFileSync(path.join(dir,'content',name+'.json'),JSON.stringify(value));
    const urls=['/blog/','/zh/網誌/','/prior/','/zh/前文/',...(dir===stage?fresh:[])];
    const map=fn=>Object.fromEntries(urls.map((p,i)=>[p,fn(i)]));
    save('pages',[...urls.map((p,i)=>({path:p,language:i%2?'zh':'en',template:i<2?'company':'article',postType:i<2?'page':'post'})),{path:'/terms/',language:'en',template:'legal'}]);
    save('language-pairs',map(i=>urls[i^1]));
    save('body-index',{...map(i=>({id:String(i),kind:i<2?'page':'post'})),'/terms/':{id:'terms',kind:'page'}});
    save('blog-posts',urls.slice(2).map(p=>({path:p,categories:[]})));
    save('blog-covers',map(i=>'/'+i+'.jpg'));
    urls.forEach((p,i)=>fs.writeFileSync(path.join(dir,'content/bodies',i+'.html'),p));
  }
  const receipt={stage,rollbackFolder};
  assert.deepEqual(scope(receipt),[...fresh,'/blog/','/zh/網誌/','/prior/','/zh/前文/'].sort());
  fs.writeFileSync(path.join(stage,'unrelated.ts'),'changed');
  assert.equal(scope(receipt),null);
  fs.unlinkSync(path.join(stage,'unrelated.ts'));
  fs.writeFileSync(path.join(stage,'content/language-pairs.json'),'{}');
  assert.equal(scope(receipt),null);
});

test('partial removal-order workspace restores fail closed',()=>{
  const check=require('./check-order-recovery.cjs');
  check(root);
  for(const [file,token] of [
    ['content/pages.json','僭建物清拆及還原工程｜天台屋'],
    ['content/pages.json','/zh/屋宇署清拆令指南/'],
    ['content/body-index.json','/zh/屋宇署清拆令指南/'],
    ['content/language-pairs.json','/zh/屋宇署清拆令指南/'],
    ['app/globals.css','nav.order-contents'],
    ['scripts/check-consistency.cjs','UBW enquiry journey'],
    ['content/bodies/removal-order-guide.html','#rooftops']
  ]) {
    assert.throws(()=>check(root,name=>{
      const source=fs.readFileSync(path.join(root,name),'utf8');
      return name===file?source.replace(token,'missing'):source;
    }),assert.AssertionError,file);
  }
});

test('only isolated homepage pricing text qualifies inside the shared component',t=>{
  const rollbackFolder=temporary(t),stage=temporary(t),file='components/shared-sections.tsx';
  const source=fs.readFileSync(path.join(root,file),'utf8');
  for(const dir of [rollbackFolder,stage]){
    for(const name of ['components','content'])fs.mkdirSync(path.join(dir,name));
    for(const name of ['pages','language-pairs','body-index'])
      fs.copyFileSync(path.join(root,'content',name+'.json'),path.join(dir,'content',name+'.json'));
    fs.writeFileSync(path.join(dir,file),source);
  }
  const changed=source.replace('Service Fees','Example Fees');
  assert.notEqual(changed,source);
  const run=text=>{fs.writeFileSync(path.join(stage,file),text);return scope({stage,rollbackFolder,changes:[]});};
  const homes=['/','/zh/首頁/'];
  assert.deepEqual(run(changed),homes);
  assert.deepEqual(classify(['content/sections/how-it-works-home-zh.html']),homes);
  assert.equal(run(changed+'// unrelated change'),null);
  assert.equal(run(changed.replace('home-minimum','other')),null);
  assert.equal(run(changed.replace('Example Fees','Example" + dynamic + "Fees')),null);
});

test('single and mixed selections bind every route through promotion and IndexNow',async t=>{
  for(const routes of [classify(['content/bodies/8767.html']),classify(['content/bodies/4993.html','content/bodies/8767.html','content/bodies/3543.html'])]){
    const {ops,state}=simulation(t);
    const data=copy=>Object.fromEntries(routes.map(r=>[r,{copy}]));
    ops.scope=()=>routes;
    ops.audit=async()=>data('approved');
    ops.pages=async origin=>data(origin===prod?'before':'approved');
    const plan=Object.fromEntries(routes.map(r=>[r,['copy']]));
    const {token}=await gate(receipt,undefined,ops);
    await assert.rejects(gate(receipt,token,{...ops,pages:async()=>({})},plan),/Incomplete/);
    await assert.rejects(gate(receipt,token,ops,{}),/approved routes/);
    assert.equal(state.calls,0);
    const result=await gate(receipt,token,ops,plan);
    assert.equal(result.verification.pages,routes.length);
    const {matchesPair}=require('./release-scope.cjs');
    assert(matchesPair(result,routes,routes.map(r=>prod+encodeURI(r))));
    assert(!matchesPair(result,routes,[prod+'/unrelated/']));
  }
});
