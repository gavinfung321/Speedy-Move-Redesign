const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {gate,record}=require('./release-flow.cjs');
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
  assert.equal(pages.length,126);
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
