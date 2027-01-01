const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');

const required = ['consistency-baseline.json', 'preservation-reference.json',
  'public-housing-4a.json', 'public-housing-8.json', 'public-housing-9.json', 'public-housing-10.json', 'public-housing-11.json', 'shop-pre-14c4-12002.json', 'shop-pre-14c4-9138.json'];

function checkInventories(dir, backup = false) {
  const lockName = 'inventory-lock.json';
  const bytes = fs.readFileSync(path.join(dir, lockName));
  const lock = JSON.parse(bytes);
  // Detect a simultaneous local edit of the snapshot and its hash.
  // Exported builds still verify the shipped lock and required names.
  const root = path.dirname(dir);
  if (fs.existsSync(path.join(root, '.git'))) {
    const head = spawnSync('git', ['show', 'HEAD:scripts/' + lockName], { cwd: root, encoding: 'utf8' });
    if (head.status !== 0) throw Error('Cannot verify the committed inventory lock');
    for (const [name, hash] of Object.entries(JSON.parse(head.stdout))) {
      if (lock[name] !== hash) throw Error('Historical inventory lock changed: ' + name);
    }
  }
  const files = new Map([[lockName, bytes]]);
  for (const name of new Set([...required, ...Object.keys(lock)])) {
    if (!/^[a-z0-9-]+\.json$/.test(name) || name === lockName || !Object.hasOwn(lock, name))
      throw Error('Invalid or missing inventory entry: ' + name);
    const file = path.join(dir, name);
    if (!fs.lstatSync(file).isFile()) throw Error('Expected a regular inventory file: ' + name);
    const data = fs.readFileSync(file);
    if (createHash('sha256').update(data).digest('hex') !== lock[name])
      throw Error('Protected inventory changed: ' + name + '. Restore from Git. Do not regenerate the lock.');
    JSON.parse(data);
    files.set(name, data);
  }
  require('./release-timing.cjs').detail('Verified', files.size - 1, 'protected inventories');
  if (!backup) return;
  const parent = path.join(path.dirname(root), 'Speedy-Move-baselines');
  fs.mkdirSync(parent, { recursive: true });
  const dest = fs.mkdtempSync(path.join(parent, 'inventory-' + Date.now() + '-'));
  for (const [name, data] of files) {
    const file = path.join(dest, name);
    fs.writeFileSync(file, data, { flag: 'wx' });
    if (!fs.readFileSync(file).equals(data)) throw Error('Backup verification failed: ' + name);
  }
  console.log('Verified external backup', dest);
}

module.exports = { checkInventories };
