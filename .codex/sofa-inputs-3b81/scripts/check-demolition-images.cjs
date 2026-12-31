const sharp = require('sharp');
const pairs = require('../content/language-pairs.json');
const paths = Object.values(require('../content/pages.json'))
  .filter(p => p.template === 'demolition' && !p.path.startsWith('/zh/'))
  .flatMap(p => [p.path, pairs[p.path]]);
const origin = new URL(process.argv[2] || 'http://localhost:3000').origin;
const images = new Map();
const failures = [];
async function pool(values, work) {
  const queue = [...values];
  await Promise.all(Array.from({length: 5}, async () => {
    while (queue.length) {
      const key = queue.shift();
      try {
        const res = await fetch(origin + key, {redirect:'manual', signal:AbortSignal.timeout(25000)});
        if (res.status !== 200) throw Error('HTTP ' + res.status);
        await work(key, res);
      } catch (err) {
        failures.push([key, err.message, images.get(key)]);
      }
    }
  }));
}
(async () => {
  await pool(paths, async (path, res) => {
    const html = (await res.text()).replaceAll('\\\\/', '/');
    const refs = new Set(html.match(/\/demolition\/[\w.-]+\.(?:webp|png|jpe?g|svg|avif)/gi));
    if (!refs.size) throw Error('No Demolition image references');
    for (const ref of refs) images.set(ref, [...(images.get(ref) || []), path]);
  });
  await pool(images.keys(), async (path, res) => {
    if (!res.headers.get('content-type')?.startsWith('image/')) throw Error('Wrong MIME type');
    await sharp(Buffer.from(await res.arrayBuffer())).raw().toBuffer();
  });
  console.log(origin, paths.length, 'pages', images.size, 'unique Demolition images', failures.length, 'failures');
  if (failures.length) {console.error(failures); process.exitCode = 1;}
})();
