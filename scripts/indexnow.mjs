#!/usr/bin/env node
import fs from "node:fs";
import { homedir } from "node:os";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { parse } = require("next/dist/compiled/node-html-parser");
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const KEY = "6uct4kw7h37cgpza98e8cytjfs5a8unp";
const HOST = "speedy-move.com";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const BATCH = 100;
const origin = 'https://' + HOST;
const state = path.join(homedir(), '.speedy-move', 'indexnow');
const history = path.join(state, 'history.jsonl');

const DEMOLITION_PATHS = [
  "/demolition-and-restoration/",
  "/home-demolition/",
  "/shop-demolition/",
  "/restaurant-demolition/",
  "/office-demolition/",
  "/unauthorized-structure-demolition/",
  "/demolition-prices/",
  "/demolition-faq/",
  "/public-housing-demolition/",
  "/demolition-projects/",
  "/zh/清拆服務/",
  "/zh/住宅清拆/",
  "/zh/商舖清拆/",
  "/zh/餐廳清拆/",
  "/zh/辦公室清拆/",
  "/zh/清拆僭建物/",
  "/zh/清拆價錢/",
  "/zh/清拆常見問題/",
  "/zh/公屋清拆/",
  "/zh/工程案例/",
];


export function canonical(input) {
  assert(typeof input === 'string' && input.length, 'Empty URL');
  const raw = input.startsWith(origin + '/') ? input.slice(origin.length) : input;
  assert(/^\/(?!\/)/.test(raw) && !/[\\?#\s]/.test(raw), 'Expected a production URL or root-relative path: ' + input);
  const decoded = decodeURIComponent(raw);
  assert(!/[\\?#%\s\x00-\x1f]/.test(decoded) && !decoded.includes('//') &&
    !decoded.split('/').some(x => x === '.' || x === '..') &&
    !/%2f/i.test(raw), 'Invalid path: ' + input);
  return origin + encodeURI(decoded.endsWith('/') ? decoded : decoded + '/');
}

export function options(args) {
  const flags = args.filter(a => a.startsWith('-'));
  const paths = args.filter(a => !a.startsWith('-'));
  const submit = flags.includes('--submit');
  const deployment = flags.find(a => a.startsWith('--deployment='))?.split('=')[1];
  for (const f of flags) assert(['--submit','--dry-run','--all','--demolition'].includes(f) ||
    /^--deployment=dpl_[a-zA-Z0-9]+$/.test(f), 'Unknown option: ' + f);
  assert(flags.filter(f=>f.startsWith('--deployment=')).length <= 1);
  const scopes = Number(flags.includes('--all')) + Number(flags.includes('--demolition')) + Number(paths.length>0);
  assert(scopes <= 1, 'Choose one scope');
  if (submit) assert(deployment && scopes === 1 && !flags.includes('--dry-run'),
    'Submission requires a promoted --deployment=dpl_... and explicit paths, --demolition or --all');
  return {submit, deployment, requested: flags.includes('--demolition') ? DEMOLITION_PATHS : paths};
}

async function read(url, type,referenceOrigin) {
  const response = await fetch(url, {redirect:'error', signal:AbortSignal.timeout(30000)});
  assert.equal(response.status, 200, url + ' HTTP ' + response.status);
  // Vercel excludes its immutable host from indexing. Only use it for comparison.
  if(referenceOrigin){
    assert.match(referenceOrigin,/^https:\/\/speedy-move-[a-z0-9-]+\.vercel\.app$/);
    assert.equal(new URL(url).origin,referenceOrigin);
  }else assert(!/\b(noindex|none)\b/i.test(response.headers.get('x-robots-tag')||''),'Blocked indexing: '+url);
  assert(response.headers.get('content-type')?.includes(type), 'Unexpected content type: ' + url);
  return response.text();
}

export function select(xml, requested, inventory) {
  const locations = parse(xml).querySelectorAll('urlset > url > loc').map(n=>n.text.trim());
  const live = new Set(locations.map(raw=>{
    const url = canonical(raw);
    assert(raw.startsWith(origin+'/') && raw.endsWith('/') && new URL(raw).href===url, 'Noncanonical sitemap URL: '+raw);
    return url;
  }));
  assert(live.size && live.size===locations.length, 'Empty or duplicate sitemap');
  assert.deepEqual(live,new Set(inventory.filter(p=>p.template!=='category').map(p=>canonical(p.path))),
    'Production sitemap differs from active page inventory');
  const urls = requested.length ? [...new Set(requested.map(canonical))] : [...live];
  for(const url of urls) assert(live.has(url), 'Outside active sitemap: '+url);
  return urls;
}

export function fingerprint(html,url) {
  const doc=parse(html);
  const links=doc.querySelectorAll('link[rel=canonical]');
  assert(links.length===1 && links[0].getAttribute('href')===url, 'Canonical mismatch: '+url);
  assert(!doc.querySelectorAll('meta[name=robots],meta[name=googlebot]').some(n=>/\b(noindex|none)\b/i.test(n.getAttribute('content'))), 'Noindex: '+url);
  const main=doc.querySelector('main');
  assert(main && main.querySelector('h1'), 'Missing main content: '+url);
  const metadata=doc.querySelectorAll('title,meta[name=description],link[hreflang],script[type="application/ld+json"]').map(n=>n.outerHTML);
  doc.querySelectorAll('script,style,noscript').forEach(n=>n.remove());
  // Only the generated GBP age is volatile. Keep the actual posting instant.
  for(const time of main.querySelectorAll('.google-person time[datetime]')){
    const iso=time.getAttribute('datetime');
    if(Number.isFinite(Date.parse(iso)) && time.childNodes.every(n=>n.nodeType===3) &&
       /^(?:today|今天|\d+ (?:minute|hour|day|week|month|year)s? ago|\d+\s*(?:分鐘|小時|天|週|個月|年)前)$/.test(time.text.trim()))
      time.set_content('[review-date:'+iso+']');
  }
  const content=[main.text.replace(/\s+/g,' ').trim(),metadata,
    doc.querySelectorAll('a[href],img[src]').map(n=>[n.getAttribute('href'),n.getAttribute('src'),n.getAttribute('alt')])];
  return createHash('sha256').update(JSON.stringify(content)).digest('hex');
}

function verifyDeployment(id,expectedOrigin) {
  // Only constant arguments reach the Windows command interpreter.
  const args=['inspect',origin,'--json'];
  const win=process.platform==='win32';
  const info=JSON.parse(execFileSync(win?'cmd.exe':'vercel',win?['/d','/c','vercel.cmd',...args]:args,
    {cwd:root,encoding:'utf8',timeout:60000}));
  assert(info.id===id && info.name==='speedy-move' && info.target==='production' && info.readyState==='READY',
    'Deployment is not the ready production domain target');
  if(expectedOrigin)assert.equal('https://'+info.url.replace(/^https:\/\//,''),expectedOrigin,'Unexpected immutable deployment');
}

function verifiedRelease(id){
  const {parent,current}=require('./prepare-isolated-release.cjs');
  const {digest}=require('./release-pages.cjs');
  const record=current();
  assert.match(record.deployment,/^dpl_[a-zA-Z0-9]+$/);
  if(id)assert.equal(record.deployment,id,'Stale deployment');
  const load=suffix=>JSON.parse(fs.readFileSync(path.join(parent,record.deployment+suffix),'utf8'));
  assert.deepEqual(record,load('.verified.json'));
  assert.equal(record.verification.live,'passed');
  assert.equal(record.verification.candidate,'passed');
  assert.match(record.approval,/^[a-f0-9]{64}$/);
  const report=load('.'+record.approval+'.review.json');
  assert.equal(digest(report),record.approval,'Review digest mismatch');
  assert.equal(report.candidate,record.verification.pageHash);
  assert.deepEqual(report.receipt,load('.json'));
  assert.equal(report.receipt.id,record.deployment);
  assert.equal(report.receipt.stage,record.folder);
  assert.equal(report.receipt.sha256,record.sha256);
  assert.match(report.receipt.url,/^https:\/\/speedy-move-[a-z0-9-]+\.vercel\.app$/);
  return {id:record.deployment,url:report.receipt.url,inventory:JSON.parse(fs.readFileSync(path.join(record.folder,'content/pages.json'),'utf8'))};
}

export async function verifySelected(url,release,readPage=read){
  assert.equal(canonical(url),url);
  const [live,approved]=await Promise.all([readPage(url,'text/html'),
    readPage(release.url+new URL(url).pathname,'text/html',release.url)]);
  const hash=fingerprint(live,url);
  assert.equal(hash,fingerprint(approved,url),'Published page differs from verified deployment: '+url);
  return hash;
}

export function pending(items, records) {
  const latest=new Map(), attempts=new Map();
  for(const row of records){
    if(row.status===429 && Date.parse(row.retryAfter)>Date.now()) throw Error('Rate limited until '+row.retryAfter);
    for(const item of row.items){
      if(row.status==='started') attempts.set(item.url,row.id);
      else if(Number.isInteger(row.status)){
        if(attempts.get(item.url)===row.id) attempts.delete(item.url);
        if(row.status===200 || row.status===202) latest.set(item.url,item);
      }
    }
  }
  return items.filter(item=>{
    const last=latest.get(item.url);
    assert(!attempts.has(item.url),'Unconfirmed earlier attempt, reconcile first: '+item.url);
    if(last?.hash===item.hash) return false;
    // Frozen, verified v1 -> v2 pairs. Never infer a baseline from a new live page.
    const migrated=last && !last.version && require('./indexnow-legacy.json')[last.hash];
    return !migrated || migrated!==item.hash;
  });
}


export async function send(items, deployment, {post, log, verify, report=console.log}) {
  for(let i=0;i<items.length;i+=BATCH){
    verify(deployment);
    const batch=items.slice(i,i+BATCH);
    const entry={id:crypto.randomUUID(),deployment,items:batch};
    log({...entry,status:'started'});
    const response=await post(ENDPOINT,{method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),
      headers:{'Content-Type':'application/json; charset=utf-8'},
      body:JSON.stringify({host:HOST,key:KEY,keyLocation:KEY_LOCATION,urlList:batch.map(x=>x.url)})});
    const status=response.status;
    const result={...entry,status};
    if(status===429){
      const value=response.headers.get('retry-after');
      const until=value && /^\d+$/.test(value) ? Date.now()+Number(value)*1000 : Date.parse(value);
      result.retryAfter=new Date(until>Date.now()?until:Date.now()+3600000).toISOString();
    }
    log(result);
    assert(status===200 || status===202,'HTTP '+status+' - stopped. '+(result.retryAfter?'Retry after '+result.retryAfter:'Review history before retrying.'));
    report(batch.length,'URLs HTTP',status,status===202?'pending verification':'received');
  }
}

async function main(){
  require('./release-workspace.cjs')();
  const {submit,deployment,requested}=options(process.argv.slice(2));
  if(submit)require('./release-tests.cjs').ensure(['indexnow']);
  console.log(submit?'Submission preflight':'DRY RUN - GET only, no submissions or history writes');
  assert.equal(fs.readFileSync(path.join(root,'public',KEY+'.txt'),'utf8'),KEY,'Invalid local key file');
  const keyText=await read(KEY_LOCATION,'text/plain');
  if(!submit && keyText===KEY+'\n') console.warn('Live key has a trailing LF. Submission blocked until the corrected key is live.');
  else assert(keyText===KEY,'Invalid live key file');
  const selected=requested.length>0 && !process.argv.slice(2).includes('--demolition');
  const release=selected?verifiedRelease(deployment):null;
  const urls=select(await read(origin+'/sitemap.xml','xml'),requested,release?.inventory??require('../content/pages.json'));
  console.log('Verified production sitemap. Selected',urls.length,'URLs');
  if(release){
    verifyDeployment(release.id,release.url);
  }else if(submit){
    verifyDeployment(deployment);
    if(!await require('./release-scope.cjs').verifyFocused(deployment,[...urls])) execFileSync(process.platform==='win32'?'cmd.exe':'npm',
      process.platform==='win32'?['/d','/c','npm.cmd','run','release:verify']:['run','release:verify'],{cwd:root,stdio:'inherit'});
  }
  const queue=[...urls], hashes=new Map();
  await Promise.all(Array.from({length:5},async()=>{
    while(queue.length){
      const url=queue.shift();
      hashes.set(url,release?await verifySelected(url,release):fingerprint(await read(url,'text/html'),url));
    }
  }));
  const lock=path.join(state,'submit.lock');
  if(submit){
    fs.mkdirSync(state,{recursive:true,mode:0o700});
    fs.writeFileSync(lock,deployment,{flag:'wx'});
  }
  try{
    const records=fs.existsSync(history)?fs.readFileSync(history,'utf8').split('\n').filter(Boolean).map(line=>JSON.parse(line)):[];
    const items=pending(urls.map(url=>({url,hash:hashes.get(url),version:2})),records);
    console.log('Validated',hashes.size,'canonical pages.',items.length,'new or changed against local history,',urls.length-items.length,'unchanged.',Math.ceil(items.length/BATCH),'batches.');
    if(!submit){
      for(const item of items) console.log(item.url);
      return;
    }
    await send(items,deployment,{post:fetch,verify:id=>{
      if(release)assert.equal(verifiedRelease(id).url,release.url);
      verifyDeployment(id,release?.url);
    },
      log:record=>fs.appendFileSync(history,JSON.stringify({time:new Date().toISOString(),...record})+'\n',{mode:0o600,flush:true})});
  } finally {
    if(submit) fs.unlinkSync(lock);
  }
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  main().catch(error=>{console.error(error.message);process.exitCode=1});
}
