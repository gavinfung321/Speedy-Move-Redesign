// Read-only. Check the complete bilingual unit independently of the release checker.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

function checkOrderRecovery(root, read = name => fs.readFileSync(path.join(root, name), 'utf8')) {
  const catalogue = name => JSON.parse(read('content/' + name + '.json'));
  const pages = catalogue('pages'), pairs = catalogue('language-pairs');
  const posts = catalogue('blog-posts'), covers = catalogue('blog-covers'), index = catalogue('body-index');
  const guides = ['/buildings-department-removal-order-guide/', '/zh/屋宇署清拆令指南/'];
  const services = ['/unauthorized-structure-demolition/', '/zh/清拆僭建物/'];
  const titles = ['Unauthorised Building Works Removal | Rooftop Costs & Removal Orders', '僭建物清拆及還原工程｜天台屋清拆價錢｜屋宇署清拆令'];
  for (const [i, guide] of guides.entries()) {
    const service = services[i];
    for (const routes of [guides, services]) {
      const route = routes[i];
      assert.equal(pages.filter(p => p.path === route).length, 1, route);
      assert.equal(pairs[route], routes[1-i], route + ' translation');
      assert.equal(pages.find(p => p.path === route).language, i ? 'zh' : 'en', route);
    }
    const page = pages.find(p => p.path === guide);
    assert.equal(page.template, 'article', guide);
    assert.ok(page.title && page.description && page.seoTitle && page.socialImage, guide);
    assert.equal(covers[guide], page.socialImage, guide + ' cover');
    const entries = posts.filter(p => p.path === guide);
    assert.equal(entries.length, 1, guide + ' blog catalogue');
    assert.equal(entries[0].date, '2026-12-30T14:29:46+08:00', guide);
    assert.equal(index[guide]?.id, (i ? 'zh-' : '') + 'removal-order-guide', guide + ' body');
    const article = read('content/bodies/' + index[guide].id + '.html');
    assert.ok(article.includes('datetime="' + entries[0].date + '"') && article.includes('href="' + service + '"'), guide);
    const nav = article.match(/^<nav class="order-contents"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav, guide + ' contents');
    const links = [...nav.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(links).size, 11, guide);
    assert.deepEqual(links, [...article.matchAll(/<h2[^>]* id="([^"]+)"/g)].map(m => m[1]), guide + ' headings');
    assert.equal(pages.find(p => p.path === service).seoTitle, titles[i], service);
    const body = read('content/bodies/' + index[service].id + '.html');
    for (const hash of ['', 'structures', 'rooftops', 'minor-works']) {
      assert.ok(body.includes('href="' + guide + (hash ? '#' + hash : '') + '"') && (!hash || links.includes(hash)), service + hash);
    }
  }
  assert.ok(/nav\.order-contents\s*\{\s*position:\s*sticky/.test(read('app/globals.css')), 'Missing sticky menu CSS');
  assert.ok(read('app/[...slug]/page.tsx').includes('<OrderContents '), 'Missing menu component');
  assert.ok(read('components/order-contents.tsx').includes('aria-current'), 'Missing active section');
  assert.ok(read('scripts/check-consistency.cjs').includes('UBW enquiry journey'), 'Stale service checker');
}

module.exports = checkOrderRecovery;
if (require.main === module) {
  checkOrderRecovery(path.resolve(process.argv[2] || path.join(__dirname, '..')));
  console.log('Verified both removal-order guides and both UBW services');
}
