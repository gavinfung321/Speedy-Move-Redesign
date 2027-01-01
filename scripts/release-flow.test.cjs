const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {gate,record}=require('./release-flow.cjs');
test('local pre-upload fails closed on missing scope and incomplete source',t=>{
  const {run}=require('./release-preflight.cjs');
  const dir=temporary(t);
  assert.throws(()=>run(dir,[]));
  assert.throws(()=>run(dir,['/washer-dryer-removal/']),/Local pre-upload checks failed/);
});
test('offline projection enforces referral, metadata, language, schema and media checks',()=>{
  const {validate}=require('./release-preflight.cjs');
  const en='/washer-dryer-removal/',zh='/zh/washer/',pairs={[en]:zh,[zh]:en};
  const pages=[en,zh].map(path=>({path,template:'item-service'}));
  const html='<title>Title</title><meta name="description" content="Description">'+
    pages.map(p=>'<link hreflang="x" href="https://speedy-move.com'+p.path+'">').join('')+
    '<main><h1>Washer</h1><a href="https://wa.me/85260815096">6081 5096</a>'+
    '<a href="https://wa.me/85298477838">Quote</a><img src="/photo.webp"></main>'+
    '<script type="application/ld+json">{"@type":["WebPage","Service","BreadcrumbList"]}</script>';
  for(const route of [en,zh]){
    const check=(source,map=pairs)=>validate(route,source,pages,map,{'photo.webp':'hash'});
    check(html);
    assert.throws(()=>check(html,{[route]:pairs[route]}),/reciprocal pair/);
    for(const [key,error] of [['6081 5096',/recycling contact/],['85298477838',/WhatsApp/],
      ['Service',/Service/],['photo.webp',/unknown media/],['Description',/metadata/],
      ['<h1>',/H1/],[zh,/language pair/]])assert.throws(()=>check(html.replace(key,'')),error);
  }
});
test('renovation selection needs both bodies and the exact reviewed parent and layout files',()=>{
  const {renovationSelection}=require('./prepare-isolated-release.cjs');
  const id='c444f8e96d01a2c03c6ea24f7e9c96b5816839c267756de337af0f35daaf3cbb';
  const files=['app/globals.css','content/bodies/8615.html','app/[...slug]/page.tsx','content/bodies/10707.html','components/imported-body.tsx'];
  assert(renovationSelection(id,files));
  assert(!renovationSelection('different',files));
  for(const f of files)assert(!renovationSelection(id,files.filter(n=>n!==f)));
  for(const f of ['content/pages.json','scripts/release-assets.json',files[0]])assert(!renovationSelection(id,[...files,f]));
});
test('renovation isolation preserves unrelated production changes and rejects duplicate source blocks',t=>{
  const {renovationOverlay}=require('./prepare-isolated-release.cjs');
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rw-test-'));
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
  const base=path.join(tmp,'base'),stage=path.join(tmp,'draft');
  const page='app/[...slug]/page.tsx',css='app/globals.css',manifest='scripts/release-assets.json';
  const layout='  const isRenovationWaste = route;\n  const useItemLayout = prior || isRenovationWaste;';
  const rules='article.service-page:has(.renovation-types) {\n  color: inherit;\n}';
  const item='  "collection-photos/renovation-examples.webp": [1,"example"],';
  for(const d of [base,stage])for(const folder of ['app/[...slug]','scripts'])fs.mkdirSync(path.join(d,folder),{recursive:true});
  const put=(d,n,s)=>fs.writeFileSync(path.join(d,n),s);
  put(base,page,'live\n  const useItemLayout = prior;');
  put(base,css,'original');
  put(base,manifest,'  "collection-photos/renovation-loading.webp": [2,"existing"]');
  const entries=[[css,rules],[page,layout.replace('prior ||','unpublished || prior ||')],[manifest,item]];
  for(const [file,data] of entries)put(stage,file,'unpublished\n'+data+'\nother');
  const result=renovationOverlay(base,stage);
  assert.equal(result[page],'live\n'+layout);
  assert.equal(result[css],'original\n'+rules+'\n');
  assert.equal(result[manifest],item+'\n  "collection-photos/renovation-loading.webp": [2,"existing"]');
  for(const [file,data] of entries){
    put(stage,file,data+'\n'+data);
    assert.throws(()=>renovationOverlay(base,stage),/Ambiguous renovation/);
    put(stage,file,data);
  }
});
test('localized footer includes all active consumers and paired owners or refuses uncertain scope',()=>{
  const {localizedConsumers}=require('./release-scope.cjs');
  const pages=['/','/legal/','/zh/條款/','/zh/首頁/'].map(path=>({path,language:path.startsWith('/zh/')?'zh':'en'}));
  assert.deepEqual(localizedConsumers(pages,['/legal/','/zh/條款/'],'zh'),['/legal/','/zh/條款/','/zh/首頁/']);
  assert.equal(localizedConsumers(pages,null,'zh'),null);
  assert.equal(localizedConsumers(pages,['/bad/'],'zh'),null);
  assert.equal(localizedConsumers(pages,['/','/legal/'],'zh'),null);
  assert.equal(localizedConsumers([...pages,{path:'/zh/wrong/',language:'en'}],['/'],'zh'),null);
});
test('isolated inventory rejects unreviewed manifests',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'inventory-check-'));
  try{
    fs.mkdirSync(path.join(dir,'scripts'));
    fs.writeFileSync(path.join(dir,'scripts/release-assets.json'),'{}');
    assert.throws(()=>require('./check-release-assets.cjs').inventoryFor(dir),/Unapproved/);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('exercise equipment selection requires the reviewed parent and exact bilingual input set',()=>{
  const {exerciseSelection}=require('./prepare-isolated-release.cjs');
  const parent='a7ce167ef494c08472d6611445b1763b950d21b66d670cc8a81176537eff3d56';
  const files=['content/bodies/8627.html','content/bodies/10735.html','content/pages.json',
    'scripts/disposal-category-changes.json','app/globals.css','app/[...slug]/page.tsx'];
  assert(exerciseSelection(parent,files));
  assert(!exerciseSelection('other',files));
  for(const f of files)assert(!exerciseSelection(parent,files.filter(n=>n!==f)));
  for(const extra of ['components/homepage-contact.tsx',files[0],'scripts/release-assets.json'])
    assert(!exerciseSelection(parent,[...files,extra]));
});
test('exercise equipment isolation keeps production dispatch and excludes unrelated draft styles',t=>{
  const {exerciseOverlay}=require('./prepare-isolated-release.cjs');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'exercise-test-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const page='app/[...slug]/page.tsx',css='app/globals.css',catalogue='content/pages.json',inventory='scripts/disposal-category-changes.json';
  const base=path.join(dir,'before'),stage=path.join(dir,'after');
  for(const d of [base,stage]){
    fs.mkdirSync(path.join(d,'app/[...slug]'),{recursive:true});
    fs.mkdirSync(path.join(d,'content'),{recursive:true});
    fs.mkdirSync(path.join(d,'scripts'),{recursive:true});
  }
  const prior='  const isTreadmill = page.path === "/treadmill-removal/" || page.path === "/zh/棄置跑步機/";\n  const useItemLayout = isTreadmill || isRenovationWaste;\n';
  const flag='  const isExerciseEquipment = page.path === "/exercise-equipment-removal/" || page.path === "/zh/棄置健身器材/";';
  fs.writeFileSync(path.join(base,page),prior);
  fs.writeFileSync(path.join(base,css),'prior\n');
  fs.writeFileSync(path.join(stage,page),'unrelated washer\n'+flag+'\n  const useItemLayout = isTreadmill || isRenovationWaste || isPoolTable || isExerciseEquipment;\n');
  const block='article.service-page:has(.exercise-types) {\n  color: inherit;\n}';
  const write=s=>fs.writeFileSync(path.join(stage,css),s);
  write('body {}\n'+block+'\n.washer-page {}\n');
  const livePages=[{path:'/exercise-equipment-removal/',seoTitle:'EN',description:'old-en'},{path:'/zh/棄置健身器材/',seoTitle:'舊標題',description:'舊描述'}];
  const draftPages=[{path:'/exercise-equipment-removal/',seoTitle:'EN',description:'old-en'},{path:'/zh/棄置健身器材/',seoTitle:'新標題',description:'新描述'},{path:'/washer-dryer-removal/',description:'washer'}];
  fs.writeFileSync(path.join(base,catalogue),JSON.stringify(livePages,null,2)+'\n');
  fs.writeFileSync(path.join(stage,catalogue),JSON.stringify(draftPages,null,2)+'\n');
  fs.writeFileSync(path.join(base,inventory),JSON.stringify({'/exercise-equipment-removal/':{copy:'old'},'/zh/棄置健身器材/':{copy:'舊'},'/pool-table-removal/':{copy:'pool'}},null,2)+'\n');
  fs.writeFileSync(path.join(stage,inventory),JSON.stringify({'/exercise-equipment-removal/':{copy:'new'},'/zh/棄置健身器材/':{copy:'新'},'/pool-table-removal/':{copy:'changed-pool'}},null,2)+'\n');
  const result=exerciseOverlay(base,stage);
  assert.equal(result[css],'prior\n\n'+block+'\n');
  assert.equal(result[page],prior.replace('  const useItemLayout = isTreadmill || isRenovationWaste;','  const useItemLayout = isTreadmill || isRenovationWaste || isExerciseEquipment;').replace('  const isTreadmill = page.path === "/treadmill-removal/" || page.path === "/zh/棄置跑步機/";\n','  const isTreadmill = page.path === "/treadmill-removal/" || page.path === "/zh/棄置跑步機/";\n'+flag+'\n'));
  assert.deepEqual(JSON.parse(result[catalogue]),[{path:'/exercise-equipment-removal/',seoTitle:'EN',description:'old-en'},{path:'/zh/棄置健身器材/',seoTitle:'新標題',description:'新描述'}]);
  assert.deepEqual(JSON.parse(result[inventory]),{'/exercise-equipment-removal/':{copy:'new'},'/zh/棄置健身器材/':{copy:'新'},'/pool-table-removal/':{copy:'pool'}});
  for(const s of ['',block+'\n'+block]){
    write(s);
    assert.throws(()=>exerciseOverlay(base,stage),/layout drift/);
  }
});
test('treadmill selection requires the reviewed parent and exact bilingual input set',()=>{
  const {treadmillSelection}=require('./prepare-isolated-release.cjs');
  const parent='7d6636a6028bb33e6cb6a0de01f50f7cddc87d1edd5324bd72cd1f607160f4c8';
  const files=['content/bodies/8669.html','content/bodies/10730.html','components/imported-body.tsx',
    'components/homepage-contact.tsx','app/globals.css','app/[...slug]/page.tsx'];
  assert(treadmillSelection(parent,files));
  assert(!treadmillSelection('other',files));
  for(const f of files)assert(!treadmillSelection(parent,files.filter(n=>n!==f)));
  for(const extra of ['content/pages.json',files[0],'scripts/release-assets.json'])
    assert(!treadmillSelection(parent,[...files,extra]));
});
test('treadmill isolation keeps production dispatch and excludes unrelated draft styles',t=>{
  const {treadmillOverlay}=require('./prepare-isolated-release.cjs');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'treadmill-test-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const page='app/[...slug]/page.tsx',css='app/globals.css';
  const base=path.join(dir,'before'),stage=path.join(dir,'after');
  for(const d of [base,stage])fs.mkdirSync(path.join(d,'app/[...slug]'),{recursive:true});
  fs.writeFileSync(path.join(base,page),'production\n  const serviceClass = isSofa || isMattress || isBed\n    if (isSofa || isMattress || isBed) {');
  fs.writeFileSync(path.join(base,css),'prior');
  fs.writeFileSync(path.join(stage,page),'unrelated\n  const isTreadmill = match;\n  const useItemLayout = other || isBed || isTreadmill;\n    if (useItemLayout) {');
  const block='article.service-page:has(.treadmill-types) {\n  color: inherit;\n}';
  const write=s=>fs.writeFileSync(path.join(stage,css),s);
  write('body {}\n'+block+'\n.extra {}');
  const result=treadmillOverlay(base,stage);
  assert.equal(result[css],'prior\n'+block+'\n');
  assert.equal(result[page],'production\n  const isTreadmill = match;\n  const useItemLayout = isSofa || isMattress || isBed || isTreadmill;\n  const serviceClass = useItemLayout\n    if (useItemLayout) {');
  for(const s of ['',block+'\n'+block]){
    write(s);
    assert.throws(()=>treadmillOverlay(base,stage),/layout drift/);
  }
});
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
  await assert.rejects(prepareComparison(stage,previous,()=>assert.fail('unexpected read')),/No proven affected pages/);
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
test('predeclared approval plan rejects drift and unexpected fields',t=>{
  const {expectedPlan}=require('./release-flow.cjs'),{digest}=require('./release-pages.cjs');
  const file=path.join(temporary(t),'expected.json'),plan={'/':['copy']};
  fs.writeFileSync(file,JSON.stringify(plan));
  const changes=[{route:'/',field:'copy'}];
  assert.deepEqual(expectedPlan(file,digest(plan),changes),plan);
  assert.throws(()=>expectedPlan(file,digest(plan),[...changes,{route:'/',field:'media'}]),/approved routes/);
  fs.writeFileSync(file,'{}');
  assert.throws(()=>expectedPlan(file,digest(plan),[]),/plan changed/);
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
test('checker review binds both versions and never approves a concurrent or unrelated change',t=>{
  const {approveChecker,verifyChecker,fingerprints}=require('./check-build.cjs');
  const dir=temporary(t),file='scripts/check-consistency.cjs',lock=path.join(dir,'scripts/release-tools.json');
  fs.mkdirSync(path.join(dir,'scripts'));
  for(const name of overlay)fs.copyFileSync(path.join(root,name),path.join(dir,name));
  const before=fs.readFileSync(lock,'utf8'),prior=verifyChecker(dir);
  const changed=path.join(dir,file);
  fs.appendFileSync(changed,'\n// reviewed\n');
  const reviewed=fingerprints(dir)[file];
  assert.throws(()=>verifyChecker(dir),/changed since review/);
  assert.throws(()=>approveChecker(dir,'0'.repeat(64),reviewed),/stale/);
  assert.throws(()=>approveChecker(dir,prior,'0'.repeat(64)),/changed during review/);
  fs.writeFileSync(lock+'.review','busy');
  assert.throws(()=>approveChecker(dir,prior,reviewed),{code:'EEXIST'});
  assert.equal(fs.readFileSync(lock+'.review','utf8'),'busy');
  fs.unlinkSync(lock+'.review');
  const pkg=path.join(dir,'package.json');
  fs.appendFileSync(pkg,' ');
  assert.throws(()=>approveChecker(dir,prior,reviewed),/Other release tooling/);
  assert.equal(fs.readFileSync(lock,'utf8'),before);
  fs.copyFileSync(path.join(root,'package.json'),pkg);
  approveChecker(dir,prior,reviewed);
  assert.equal(verifyChecker(dir),reviewed);
  assert.deepEqual(JSON.parse(fs.readFileSync(lock)),{...JSON.parse(before),[file]:reviewed});
});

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
    stage:()=>{},scope:()=>['/','/zh/'],audit:()=>{},
    pages:origin=>({'/':{copy:origin===prod&&!state.live?'old':'approved'},'/zh/':{links:'original'}}),
    promote(){state.calls++;state.live=true;},
    record:(...args)=>record(dir,...args)
  };
  return {ops,state,dir};
}
test('recovery checks the exact staged pair without promotion or record writes',async t=>{
  const {eligibility}=require('./release-flow.cjs'),{ops,state,dir}=simulation(t);
  const routes=ops.scope(),before=ops.pages(prod);
  const r={...receipt,previousSource:'parent',inputs:'selected',tooling:require('./check-build.cjs').overlay,
    comparison:{routes,baseline:require('./release-pages.cjs').digest(before)}};
  const reads={...ops,checkRecord(){},inputs:()=>r.inputs,treeStamp:()=>1,
    production:async()=>{},baseline:()=>before,localScope:()=>routes,
    current:()=>({deployment:r.previous,sha256:r.previousSource,folder:r.rollbackFolder,assetHash:'assets'})};
  assert.deepEqual(await eligibility(r,reads),routes);
  const fail=()=>{throw Error('blocked');};
  for(const change of [{checkRecord:fail},{current:()=>({})},{inputs:()=>null},{stage:fail},{production:fail},
    {localScope:()=>routes.slice(1)},{assetHash:()=>null},{project:()=>null},{baseline:()=>({})},
    {inspect:()=>({...ops.inspect(r.id),readyState:'ERROR'})},{inspect:()=>({...ops.inspect(r.id),url:'wrong'})},
    {treeStamp:(()=>{let n=0;return ()=>n++;})()}])
    await assert.rejects(eligibility(r,{...reads,...change}));
  for(const change of [{inputs:null},{changes:[]},{tooling:[]},{comparison:null},{id:r.previous}])
    await assert.rejects(eligibility({...r,...change},reads));
  assert.equal(state.calls,0);
  assert.deepEqual(fs.readdirSync(dir),['current.json']);
});
test('recovery fingerprints honor selected files and reject path traversal',t=>{
  const {inputHash}=require('./release-flow.cjs'),dir=temporary(t);
  fs.mkdirSync(path.join(dir,'app'));
  const files=['app/site.css','app/globals.css'];
  for(const f of files)fs.writeFileSync(path.join(dir,f),'original');
  const hash=inputHash(files,dir);
  fs.writeFileSync(path.join(dir,'app/other.css'),'draft');
  assert.equal(inputHash([...files].reverse(),dir),hash);
  fs.writeFileSync(path.join(dir,files[0]),'changed');
  assert.notEqual(inputHash(files,dir),hash);
  assert.throws(()=>inputHash(['app/../package.json'],dir));
});
test('slow release diagnostics use only completed intervals and never serialize event text',async()=>{
  const {diagnose,breakdown}=require('./release-timing.cjs');
  const info={id:'dpl_test',createdAt:100,ready:2000};
  const events=['Restored build cache','Creating an optimized production build','Compiled successfully',
    'Generating static pages using 3 workers (0/139)','Generating static pages (139/139) in 100ms',
    'Deploying outputs...','private'].map((text,i)=>({created:150+i*100,text}));
  const data={deployment:info.id,steps:[{label:'Vercel upload and build',ms:2400}],targetMs:60000,automatedMs:59999};
  let calls=0;
  const read=async()=>{calls++;return {info,events};};
  await diagnose(data,read);
  assert.equal(calls,0);
  data.automatedMs++;
  await diagnose(data,read);
  assert.equal(calls,1);
  assert.deepEqual(data.build,{remoteMs:1900,cliOverheadMs:500,installMs:null,buildGateMs:null,compileMs:100,
    typeCheckMs:null,staticMs:100,outputMs:1350,cacheRestored:true});
  assert(!JSON.stringify(data).includes('private'));
  assert.equal(breakdown(info,[],1).cliOverheadMs,null);
  await diagnose(data,async()=>{throw Error('private');});
  assert.equal(data.build,null);
  await diagnose(data,async()=>({info:{...info,id:'wrong'},events}));
  assert.equal(data.build,null);
});
test('release failure survives missing diagnostics and retains staged ID without approval',async t=>{
  const {report,timed,staged}=require('./release-timing.cjs'),dir=temporary(t);
  const error=Error('review failed');
  await assert.rejects(report('release-session',async()=>{
    await timed('Vercel upload and build',async()=>staged('dpl_recover'));
    throw error;
  },dir,async()=>{throw Error('diagnostics unavailable');}),e=>e===error);
  const data=JSON.parse(fs.readFileSync(path.join(dir,fs.readdirSync(dir)[0])));
  assert.equal(data.deployment,'dpl_recover');
  assert.equal(data.published,false);
  assert.equal(data.outcome,'failed');
});
test('local classification cannot start discovery on identity failure',async t=>{
  const {ops}=simulation(t);
  let classified=false,discovered=false;
  ops.localScope=()=>{classified=true;return ()=>{discovered=true;};};
  ops.inspect=()=>{throw Error('bad identity');};
  await assert.rejects(gate(receipt,undefined,ops),/bad identity/);
  assert(classified && !discovered);
});
test('final checks overlap and late changes block recording',async t=>{
  const {ops,state,dir}=simulation(t);
  const {token}=await gate(receipt,undefined,ops);
  let started=false,complete=false;
  ops.treeStamp=()=>complete?'changed':'original';
  ops.stage=()=>{if(state.live)started=true;};
  ops.audit=async origin=>{
    if(state.live){
      await new Promise(resolve=>setImmediate(resolve));
      assert(started);
      complete=true;
    }
    return ops.pages(origin);
  };
  await assert.rejects(gate(receipt,token,ops,{'/':['copy']}),/tree changed/);
  assert.equal(current(dir).deployment,'dpl_old');
});
test('missing or ambiguous ownership never starts a deployment audit',async t=>{
  const {ops,state}=simulation(t);
  let reads=0;
  ops.pages=ops.audit=()=>{reads++;return {};};
  for(const value of [null,[],['/','/'],{owners:['/']},()=>['/']]){
    ops.scope=()=>value;
    await assert.rejects(gate(receipt,undefined,ops),/No proven affected pages/);
  }
  assert.equal(reads,0);
  assert.equal(state.calls,0);
});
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
    if(fault==='candidate audit'){
      ops.audit=()=>{throw Error(fault)};
      await assert.rejects(gate(receipt,undefined,ops),/candidate audit/);
      assert.equal(state.calls,0);
      assert.equal(current(dir).deployment,'dpl_old');
      return;
    }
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
      if(origin===prod&&fault==='live checks')throw Error(fault);

    };
    ops.pages=origin=>{
      if(origin!==prod && fault==='late production change')ops.inspect=()=>({...inspect(prod),id:'dpl_other'});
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
test('representative navigation and controls preserve bilingual owners and reject behavior changes',t=>{
  const stage=temporary(t),rollbackFolder=temporary(t);
  const header='components/site-header.tsx',float='components/whatsapp-button.tsx',menu='content/menus.json';
  for(const dir of [stage,rollbackFolder]){
    for(const sub of ['components','content/bodies','app'])fs.mkdirSync(path.join(dir,sub),{recursive:true});
    for(const file of [header,float,menu,'content/body-index.json','content/pages.json','content/language-pairs.json'])
      fs.copyFileSync(path.join(root,file),path.join(dir,file));
    fs.writeFileSync(path.join(dir,'content/bodies/8767.html'),'terms');
    fs.writeFileSync(path.join(dir,'app/globals.css'),'.furniture-tiles .item-card span { line-height: 1.25; }');
  }
  const source=file=>fs.readFileSync(path.join(rollbackFolder,file),'utf8');
  const run=(file,next)=>{
    fs.writeFileSync(path.join(stage,file),next);
    return scope({stage,rollbackFolder});
  };
  const expected=['/','/zh/首頁/','/furniture-disposal/','/zh/棄置傢俬/'].sort();
  assert.deepEqual(run(header,source(header).replace('const enquiryLabel = chinese ? "','const enquiryLabel = chinese ? "測試')),expected);
  assert.equal(run(header,source(header).replace('const enquiryLabel =','const enquiryLabel = false ||')),null);
  run(header,source(header));
  const rows=JSON.parse(source(menu)),contact=rows.find(x=>x.menu==='main-menu'&&x.url==='/contact/');
  contact.title+=' Test';
  assert.deepEqual(run(menu,JSON.stringify(rows)),expected);
  contact.url='https://example.org/';
  assert.equal(run(menu,JSON.stringify(rows)),null);
  run(menu,source(menu));
  assert.deepEqual(run(float,source(float).replace('aria-label="','aria-label="Contact ')),expected);
  assert.equal(run(float,source(float).replace('site.whatsapp','site.phoneTel')),null);
  run(float,source(float));
  assert.deepEqual(run('app/globals.css',source('app/globals.css').replace('1.25','1.3')),expected);
  assert.deepEqual(run('content/bodies/8767.html','edited'),[...expected,'/terms-conditions/','/zh/條款及細則/'].sort());
  assert.equal(run('app/globals.css','body { color: red }'),null);
});
test('footer link edits check four representatives plus directly edited owners, never unrelated code',t=>{
  const stage=temporary(t),rollbackFolder=temporary(t);
  const file='components/site-footer.tsx',body='content/bodies/8767.html';
  const old=fs.readFileSync(path.join(root,file),'utf8');
  const {links}=require('./release-scope.cjs').footerLinks(old);
  assert.equal(links.length,3);
  const label=links[2].zhText;
  const change=old.replace('>'+label+'</Link>', '>'+label+'測試</Link>');
  assert.notEqual(old,change);
  for(const dir of [stage,rollbackFolder]){
    for(const sub of ['components','content/bodies'])fs.mkdirSync(path.join(dir,sub),{recursive:true});
    for(const name of ['pages.json','body-index.json','language-pairs.json'])
      fs.copyFileSync(path.join(root,'content',name),path.join(dir,'content',name));
    fs.writeFileSync(path.join(dir,file),old);
    fs.writeFileSync(path.join(dir,body),'terms');
    fs.writeFileSync(path.join(dir,'content/bodies/zh-terms.html'),'條款');
  }
  const run=source=>{
    fs.writeFileSync(path.join(stage,file),source);
    return scope({stage,rollbackFolder});
  };
  const sample=['/','/zh/首頁/','/furniture-disposal/','/zh/棄置傢俬/'];
  assert.deepEqual(run(change),sample.sort());
  assert.equal(run(change.replace(links[2].zh,'/zh/不存在的測試頁面/')),null);
  assert.equal(run(change+'\n// unrelated'),null);
  assert.equal(run(change.replace('const chinese =','const chinese = true ||')),null);
  fs.writeFileSync(path.join(stage,body),'new terms');
  fs.writeFileSync(path.join(stage,'content/bodies/zh-terms.html'),'新條款');
  assert.deepEqual(run(change),[...sample,'/terms-conditions/','/zh/條款及細則/'].sort());
});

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
test('service styles prove both owners before upload and fail closed on mixed or escaped scope',t=>{
  const rollbackFolder=temporary(t),stage=temporary(t);
  const prefix='article.service-page:has(.sofa-types)';
  const old='body{color:black}'+prefix+'{.card{padding:1rem}}';
  const next=old+'@media (width < 800px){'+prefix+' .card { display:grid; > div { gap:1rem } }}';
  for(const dir of [rollbackFolder,stage]){
    fs.mkdirSync(path.join(dir,'content/bodies'),{recursive:true});
    fs.mkdirSync(path.join(dir,'app'));
    for(const name of ['pages','language-pairs','body-index'])
      fs.copyFileSync(path.join(root,'content',name+'.json'),path.join(dir,'content',name+'.json'));
    for(const id of [8395,10683])fs.writeFileSync(path.join(dir,'content/bodies/'+id+'.html'),'<div class="sofa-types">'+dir+'</div>');
    fs.writeFileSync(path.join(dir,'app/globals.css'),old);
  }
  const run=css=>{
    fs.writeFileSync(path.join(stage,'app/globals.css'),css);
    const receipt={stage,rollbackFolder};
    const routes=scope(receipt);
    assert(!require('./release-scope.cjs').isTextReceipt(receipt));
    return routes;
  };
  assert.deepEqual(run(next),['/sofa-removal/','/zh/棄置梳化/']);
  const receipt={stage,rollbackFolder},review=require('./release-scope.cjs').styleReview;
  scope(receipt);
  assert.equal(review(receipt),undefined);
  for(const id of [8395,10683])fs.copyFileSync(path.join(rollbackFolder,'content/bodies/'+id+'.html'),path.join(stage,'content/bodies/'+id+'.html'));
  assert.deepEqual(scope(receipt),['/sofa-removal/','/zh/棄置梳化/']);
  assert.deepEqual(review(receipt),{file:'app/globals.css',firstLine:1,removed:[old],added:[next]});
  fs.writeFileSync(path.join(stage,'app/globals.css'),old);
  scope(receipt);
  assert.equal(review(receipt),undefined);
  for(const id of [8395,10683])fs.writeFileSync(path.join(stage,'content/bodies/'+id+'.html'),'<div class="sofa-types">'+stage+'</div>');
  for(const css of [next+'body{color:red}',next.replace('black','red'),next.replace(' .card {',', body {'),
    next.replace(' .card {',' + div {'),next.replace('display:grid','background:url(/asset)'),
    next.replace('display:grid','@font-face {font-family:example}'),next+'{'])
    assert.equal(run(css),null);
  fs.writeFileSync(path.join(stage,'content/bodies/5195.html'),'<div class="sofa-types"></div>');
  fs.writeFileSync(path.join(rollbackFolder,'content/bodies/5195.html'),'other');
  assert.equal(run(next),null);
});

function serviceFixture(t){
  const base=temporary(t),stage=temporary(t);
  const css='app/globals.css',changes=[css,'content/bodies/8395.html','content/bodies/10683.html'];
  const old='body{color:black}article.service-page:has(.other-types){color:red}';
  const block='article.service-page:has(.sample-types){.card{padding:1rem;&::before { content: none; }}}';
  const write=(dir,n,s)=>fs.writeFileSync(path.join(dir,n),s);
  for(const dir of [base,stage]){
    fs.mkdirSync(path.join(dir,'content/bodies'),{recursive:true});
    fs.mkdirSync(path.join(dir,'app'));
    for(const name of ['pages','language-pairs','body-index'])
      fs.copyFileSync(path.join(root,'content',name+'.json'),path.join(dir,'content',name+'.json'));
    for(const n of changes.slice(1))write(dir,n,dir===base?'original':'<div class="sample-types">Updated</div>');
    write(dir,css,dir===base?old:'body{color:green}'+block);
  }
  const isolate=()=>require('./release-scope.cjs').isolateServicePair(base,stage,changes);
  return {base,stage,css,changes,old,block,write,isolate};
}
function separateStyles(t){
  const f=serviceFixture(t),{base,stage,css,changes,block,old,write}=f;
  const sheet='app/services/sample.css',entry='app/site.css';
  const imports='@import "./globals.css";\n@import "./review-controls.css";\n';
  const next=imports.replace('@import "./review','@import "./services/sample.css";\n@import "./review');
  for(const n of changes.slice(1))fs.copyFileSync(path.join(stage,n),path.join(base,n));
  write(base,css,old+block);
  write(base,entry,imports);
  write(stage,entry,next);
  write(stage,css,'body{display:none}');
  fs.mkdirSync(path.join(stage,'app/services'));
  write(stage,sheet,block+'\n');
  changes.splice(1,2,entry,sheet);
  const receipt={stage,rollbackFolder:base};
  return {...f,receipt,sheet,entry,next,read:(dir,n)=>fs.readFileSync(path.join(dir,n),'utf8')};
}
test('service CSS migration copies only the verified wrapper, with a review of all three files',t=>{
  const {base,stage,css,sheet,entry,next,receipt,read,write,isolate,block,old}=separateStyles(t);
  isolate();
  assert.equal(read(stage,css),old);
  assert.equal(read(base,css),old+block);
  assert.deepEqual(scope(receipt),['/sofa-removal/','/zh/棄置梳化/']);
  const review=require('./release-scope.cjs').styleReview;
  assert.deepEqual(review(receipt).migration.map(x=>x.file),[css,sheet,entry]);
  for(const [n,bad] of [[sheet,block.replace('1rem','2rem')],[css,old+'body{}'],[entry,next+next]]){
    const good=read(stage,n);
    write(stage,n,bad);
    assert.equal(scope(receipt),null);
    assert.equal(review(receipt),undefined);
    write(stage,n,good);
  }
  write(stage,sheet,block+'body{}');
  assert.throws(isolate,/unchanged rules/);
});
test('later dedicated CSS edits enforce the same pair, imports and selector boundaries',t=>{
  const {base,stage,css,old,sheet,entry,next,receipt,write,isolate,block}=separateStyles(t);
  isolate();
  fs.mkdirSync(path.join(base,'app/services'));
  write(base,css,old);
  write(base,entry,next);
  write(base,sheet,block+'\n');
  const edit=block.replace('1rem','2rem');
  const run=text=>{write(stage,sheet,text);return scope(receipt);};
  const pair=['/sofa-removal/','/zh/棄置梳化/'];
  assert.deepEqual(run(edit),pair);
  assert.equal(require('./release-scope.cjs').styleReview(receipt).file,sheet);
  for(const bad of [edit+'body{}',edit+edit,edit.replace('sample-types','other-types'),
    edit.replace('.card','& + aside'),edit.replace('2rem','url(/image)'), '@import "x";'+edit])
    assert.equal(run(bad),null);
  write(stage,'content/bodies/8395.html','<div class="sample-types">New</div>');
  assert.deepEqual(run(edit),pair);
  write(stage,'content/bodies/5195.html','unrelated');
  assert.equal(run(edit),null);
});
test('service isolation retains base CSS, rechecks ownership and works after another release',t=>{
  const {base,stage,css,changes,old,block,write,isolate}=serviceFixture(t);
  const read=dir=>fs.readFileSync(path.join(dir,css),'utf8');
  const routes=()=>scope({stage,rollbackFolder:base});
  const pair=['/sofa-removal/','/zh/棄置梳化/'];
  isolate();
  assert.equal(read(base),old);
  assert.equal(read(stage),old+'\n'+block+'\n');
  assert.deepEqual(routes(),pair);
  write(stage,css,read(stage)+'body{color:blue}');
  assert.equal(routes(),null);
  const newer=old+block+'footer{display:grid}';
  write(base,css,newer);
  for(const n of changes.slice(1))write(base,n,'<div class="sample-types">Earlier</div>');
  write(base,css,newer.replace('.card','\n.card'));
  write(stage,css,block.replace('.card','\r\n.card'));
  assert.throws(isolate,/unchanged service CSS/);
  write(base,css,newer);
  write(stage,css,block.replace('1rem','2rem')+'nav{display:none}');
  isolate();
  assert.equal(read(stage),newer.replace('1rem','2rem'));
  assert.deepEqual(routes(),pair);
  write(stage,'content/bodies/5195.html','<div class="sample-types"></div>');
  assert.equal(routes(),null);
});
test('service isolation refuses ambiguous, mixed-language and unsafe changes',t=>{
  const {base,stage,css,changes,block,write,isolate}=serviceFixture(t);
  for(const bad of [block+block,block.replace('.card','& + body'),block.replace('.card','+ aside'),
    block.replace('1rem','url(/photo)'),block.replace('.card','@font-face'),block+' .sample-types{color:red}']){
    write(stage,css,bad);
    assert.throws(isolate);
    assert.equal(fs.readFileSync(path.join(stage,css),'utf8'),bad);
  }
  write(stage,css,block);
  write(base,changes[1],'<div class="sample-types"></div>');
  assert.throws(isolate,/ownership changed/);
  write(base,changes[1],'original');
  write(stage,'content/bodies/5195.html','<div class="sample-types"></div>');
  assert.throws(isolate,/Ambiguous/);
  write(stage,changes[2],'original');
  changes[2]='content/bodies/5195.html';
  assert.throws(isolate,/bilingual/);
});
test('publication tools reject linked worktrees, isolated copies and a different working directory',t=>{
  const maintained=require('./release-workspace.cjs');
  const primary=temporary(t),linked=temporary(t),isolated=temporary(t);
  fs.mkdirSync(path.join(primary,'.git'));
  fs.writeFileSync(path.join(linked,'.git'),'gitdir: '+path.join(primary,'.git/worktrees/task'));
  assert.doesNotThrow(()=>maintained(primary,primary));
  for(const [dir,cwd] of [[linked,linked],[isolated,isolated],[primary,linked],[linked,primary]])
    assert.throws(()=>maintained(dir,cwd),/maintained workspace/);
});
test('publication defaults to the guarded session and preparation stays local',()=>{
  const {cli}=require('./prepare-isolated-release.cjs'),args=['base','content/bodies/8395.html'];
  assert.deepEqual(cli(args),{action:'prepare',args});
  for(const flags of [['--upload'],['--upload','--session']])
    assert.deepEqual(cli([...flags,...args]),{action:'session',args});
  assert.deepEqual(cli(['--upload','--stage-only',...args]),{action:'stage',args:['--upload',...args]});
});

test('compact release output distinguishes each milestone and approval wait',()=>{
  const {summary}=require('./release-timing.cjs');
  const show=(action,extra={})=>summary({action,outcome:'passed',elapsedMs:70000,automatedMs:12000,approvalMs:58000,...extra});
  assert.match(show('prepare'),/Local checks passed\. No upload/);
  assert.match(show('stage'),/Staged only\. No promotion/);
  assert.match(show('review'),/Review passed\. No promotion/);
  assert.match(show('release-session'),/Review only\. No promotion.*12\.00s.*58\.00s/);
  assert.match(show('release-session',{published:true,underTarget:true}),/^Publication verified.*12\.00s/);
  assert.match(show('release-session',{published:true,automatedMs:60000,underTarget:false}),/target missed/);
  const failed={outcome:'failed',steps:[]};
  assert.match(show('release-session',failed),/No upload attempted/);
  failed.steps.push({label:'Vercel upload and build'});
  assert.match(show('release-session',failed),/No promotion/);
  failed.steps.push({label:'Promotion and live checks'});
  assert.match(show('release-session',{...failed,failedStep:'Live check'}),/^Stopped at Live check.*unverified/);
});
test('nested failure reports the innermost step, preserves errors and keeps private details out of timings',async t=>{
  const {report,timed,summary,detail}=require('./release-timing.cjs'),dir=temporary(t);
  const failure=Error('private diagnostic');
  await assert.rejects(report('prepare',()=>timed('Package',()=>timed('Verify',()=>{
    detail('private success detail');
    throw failure;
  })),dir),error=>error===failure);
  const data=JSON.parse(fs.readFileSync(path.join(dir,fs.readdirSync(dir)[0])));
  assert.equal(data.failedStep,'Verify');
  assert.match(summary(data),/^Stopped at Verify .*No upload attempted/);
  assert.equal(data.steps.length,2);
  assert(!JSON.stringify(data).includes('private'));
});
test('session timing separates approval wait and never counts review only as publication',async t=>{
  const dir=temporary(t),{report,timed}=require('./release-timing.cjs');
  await report('release-session',()=>timed('Waiting for approval',async()=>{}),dir);
  await report('release-session',()=>timed('Promotion and live checks',async()=>{}),dir);
  const logs=fs.readdirSync(dir).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f))));
  const review=logs.find(x=>!x.published),live=logs.find(x=>x.published);
  assert.equal(review.underTarget,false);
  assert.equal(review.automatedMs,Math.max(0,review.elapsedMs-review.steps[0].ms));
  assert.equal(live.targetMs,60000);
  assert.equal(live.underTarget,live.automatedMs<60000);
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

test('unscoped audit, comparison and shared changes cannot start catalogue crawls',async t=>{
  const {releaseScope}=require('./release-scope.cjs');
  const stage=temporary(t),rollbackFolder=temporary(t);
  for(const dir of [stage,rollbackFolder]){
    fs.mkdirSync(path.join(dir,'app'));
    fs.writeFileSync(path.join(dir,'app/globals.css'),'.furniture-tiles .item-card span { line-height: '+(dir===stage?'1.23':'1.15')+'; }');
  }
  t.mock.method(global,'fetch',()=>{throw Error('Unexpected page request');});
  assert.equal(releaseScope({stage,rollbackFolder,url:prod,routes:['/']}),null);
  await assert.rejects(require('./check-release-origin.cjs').audit(prod),/No proven affected pages/);
  await assert.rejects(require('./release-pages.cjs').pages(prod),/Affected pages required/);
  assert.equal(global.fetch.mock.callCount(),0);
});
test('media deltas are per source and include posters, inline backgrounds, srcset and new pages',()=>{
  const {snapshot,newMedia}=require('./release-pages.cjs');
  const snap=media=>snapshot('<title>Test</title><body><main>'+media+'</main></body>');
  const old=snap('<img src="/old.webp">');
  const current=snap('<img src="/old.webp" srcset="/new.webp 2x"><video poster="/poster.webp"></video><div style="background:url(/bg.webp)"></div>');
  assert.deepEqual(newMedia(current,old).sort(),['bg.webp','new.webp','poster.webp']);
  assert.equal(newMedia(current,{}).length,4);
  assert.deepEqual(newMedia(old,old),[]);
});
const {parse}=require('next/dist/compiled/node-html-parser');
test('known families expand together and unknown changes block unproven releases',()=>{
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
test('Junk Removal isolates both shared files and requires the full reviewed bilingual selection',t=>{
  const {junkSelection,junkOverlay}=require('./prepare-isolated-release.cjs');
  const parent='66f2932af47c82531b68fc1ee580f99a4df11a20cde3eaa1f388dee4dfad8bfe';
  const selection=["app/globals.css","content/bodies/4994.html","content/bodies/6686.html","content/sections/junk-after-collection-zh.html","content/sections/junk-faq-zh.html","content/sections/junk-faq.html","content/sections/junk-items-zh.html","content/sections/junk-items.html","lib/home-layout.ts"];
  assert(junkSelection(parent,[...selection].reverse()));
  assert(!junkSelection('other',selection));
  for(const f of selection)assert(!junkSelection(parent,selection.filter(n=>n!==f)));
  for(const f of ['proxy.ts','content/pages.json',selection[0]])assert(!junkSelection(parent,[...selection,f]));
  const base=temporary(t),draft=temporary(t),css='app/globals.css',layout='lib/home-layout.ts';
  const block='article.junk-page:has(#junk-pricing) {\n  color: red;\n}';
  const award='article.junk-page:has(#junk-pricing) .homepage-award figure img {\n  width:140px;\n}';
  const shared='if (["junk-items-zh", "junk-home-comparison-zh"]';
  for(const dir of [base,draft]){
    for(const name of ['app','lib'])fs.mkdirSync(path.join(dir,name),{recursive:true});
  }
  fs.writeFileSync(path.join(base,css),'body{}\n'+block);
  fs.writeFileSync(path.join(base,layout),'original '+shared);
  const edited=block.replace('red','blue');
  fs.writeFileSync(path.join(draft,css),'body{display:none}\n'+award+'\n'+edited);
  const updated=shared.replace('["junk-items-zh"','["junk-items", "junk-items-zh"');
  fs.writeFileSync(path.join(draft,layout),'unrelated '+updated);
  assert.deepEqual(junkOverlay(base,draft),{[css]:'body{}\n'+award+'\n'+edited,[layout]:'original '+updated});
  fs.appendFileSync(path.join(draft,css),'\n'+edited);
  assert.throws(()=>junkOverlay(base,draft),/boundaries/);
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

test('10Q service ownership, paired sections and uncertain ownership',()=>{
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
  // Verified 129-route catalogue minus the two locally discontinued tyre routes.
  const paths=pages.map(p=>p.path).sort();
  assert.equal(paths.length,127);
  assert.equal(require('./check-release-assets.cjs').sha(JSON.stringify(paths)),'19239a0ba3e4d5e3b10510ed9b422dcf0a55eaa6cc9f80c393f6f243958f2a2d');
  for(const [route,id] of [['/tire-recycling/','8725'],['/zh/棄置車胎/','10762']]){
    assert(!Object.hasOwn(index,route) && !Object.hasOwn(pairs,route) && !Object.values(pairs).includes(route));
    assert.equal(classify(['content/bodies/'+id+'.html']),null);
  }
  const legal='/zh/條款及細則/';
  assert.equal(index[legal].id,'zh-terms');
  assert.equal(pairs[legal],'/terms-conditions/');
  assert.equal(pairs['/terms-conditions/'],legal);
  assert.equal(pairs['/buildings-department-removal-order-guide/'],'/zh/屋宇署清拆令指南/');
  for(const [i,{path}] of pages.entries()){
    const expected=pairs[path]?[path,pairs[path]].sort():[path];
    assert.deepEqual(classify([bodies[i]]),expected,path);
  }
  assert.equal(classify(bodies),null);
  assert.equal(classify([...bodies].reverse()),null);
  assert.deepEqual(classify(['content/bodies/8767.html','content/bodies/4993.html','content/bodies/5784.html']),
    ['/','/terms-conditions/',legal,'/zh/首頁/'].sort());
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

test('offline results bind the shared runner and only their own suite registration',()=>{
  const {runnerHash}=require('./release-tests.cjs');
  const source=fs.readFileSync(path.join(__dirname,'release-tests.cjs'),'utf8');
  const modified=source.replace(/assets.test.cjs',\d+/,"assets.test.cjs',999");
  assert.notEqual(runnerHash(source,'assets'),runnerHash(modified,'assets'));
  for(const group of ['flow','indexnow']){
    assert.equal(runnerHash(source,group),runnerHash(modified,group));
    assert.notEqual(runnerHash(source,group),runnerHash(source+'// changed',group));
  }
});
test('offline lock excludes concurrent owners and releases after failure',t=>{
  const {withProofLock}=require('./release-tests.cjs');
  const lock=path.join(temporary(t),'test.lock');
  assert.throws(()=>withProofLock(lock,()=>{
    assert.throws(()=>fs.mkdirSync(lock),{code:'EEXIST'});
    throw Error('suite failed');
  }),/suite failed/);
  assert.equal(withProofLock(lock,()=>42),42);
});
