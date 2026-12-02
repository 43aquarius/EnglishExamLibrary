// 解密 NanguaEnglish 当前版本的 catalog.json，输出套题清单与音频路径模式
// 用法: node scripts/nangua_catalog_summary.js /tmp/nangua_catalog.json
const fs = require('fs');
const crypto = require('crypto');

const PASSPHRASE = 'zyy20269';
const ITERATIONS = 150000;
const KEY_LENGTH = 32;
const ALGO = 'aes-256-gcm';

function decrypt(envelope, resourcePath) {
  const salt = Buffer.from(envelope.salt, 'base64');
  const iv = Buffer.from(envelope.iv, 'base64');
  const dataWithTag = Buffer.from(envelope.data, 'base64');
  const tag = dataWithTag.slice(dataWithTag.length - 16);
  const ciphertext = dataWithTag.slice(0, dataWithTag.length - 16);
  const key = crypto.pbkdf2Sync(PASSPHRASE, salt, ITERATIONS, KEY_LENGTH, 'sha256');
  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  const aad = String(resourcePath).split('\\').join('/').replace(/^\.\//, '').replace(/^\/+/, '');
  decipher.setAAD(Buffer.from(aad, 'utf8'));
  return JSON.parse(Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8'));
}

const file = process.argv[2] || '/tmp/nangua_catalog.json';
const items = decrypt(JSON.parse(fs.readFileSync(file, 'utf8')), 'data/catalog.json');
const groups = {};
for (const it of items) {
  const k = `${it.exam}-${it.year}-${String(it.month).padStart(2, '0')}-s${it.set}`;
  (groups[k] ||= []).push(`${it.category}(${it.questionCount})`);
}
const keys = Object.keys(groups).sort();
console.log(`papers: ${items.length}, sets: ${keys.length}`);
console.log('first set:', keys[0], ' last set:', keys[keys.length - 1]);
console.log('sets in 2026:', keys.filter((k) => k.includes('-2026-')));
console.log('any 2026-12?', keys.some((k) => k.includes('-2026-12')));
console.log('--- incomplete sets (papers < 3 or questions != 25) ---');
for (const k of keys) {
  const set = items.filter((it) => `${it.exam}-${it.year}-${String(it.month).padStart(2, '0')}-s${it.set}` === k);
  const q = set.reduce((s, it) => s + it.questionCount, 0);
  if (set.length < 3 || q !== 25) console.log(`  ${k}: ${set.map((i) => i.id).join(', ')}  totalQ=${q}`);
}
console.log('--- audioPath patterns ---');
const pats = new Set(items.map((i) => i.audioPath.replace(/\d{4}/g, 'YYYY').replace(/_?\d{2}/g, 'MM').replace(/set\d/, 'setN').replace(/s\d\.m4a/, 'sN.m4a')));
console.log([...pats].join('\n'));
console.log('--- extra fields in catalog items ---');
console.log([...new Set(items.flatMap((i) => Object.keys(i)))].join(', '));
if (process.argv[3] === '--dump') fs.writeFileSync('/tmp/nangua_catalog_decrypted.json', JSON.stringify(items, null, 2));
