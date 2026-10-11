// 批量下载所有 255 个 papers 并保存
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');

const PASSPHRASE = 'zyy20269';
const ITERATIONS = 150000;
const KEY_LENGTH = 32;
const ALGO = 'aes-256-gcm';
const BASE = 'https://www.bilibilitoy.com/toy/NanguaEnglish/40626540251136-v23287';
const AUDIO_BASE = 'https://nanguaenglish.top';
const OUT_DIR = '/home/z/my-project/src/lib/nangua-data';

function b64ToBuf(b64) { return Buffer.from(b64, 'base64'); }
function deriveKey(salt) { return crypto.pbkdf2Sync(PASSPHRASE, salt, ITERATIONS, KEY_LENGTH, 'sha256'); }

function decrypt(envelope, resourcePath) {
  const salt = b64ToBuf(envelope.salt);
  const iv = b64ToBuf(envelope.iv);
  const dataWithTag = b64ToBuf(envelope.data);
  const tag = dataWithTag.slice(dataWithTag.length - 16);
  const ciphertext = dataWithTag.slice(0, dataWithTag.length - 16);
  const key = deriveKey(salt);
  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  const aad = String(resourcePath).split('\\').join('/').replace(/^\.\//, '').replace(/^\/+/, '');
  decipher.setAAD(Buffer.from(aad, 'utf8'));
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return JSON.parse(decrypted.toString('utf8'));
}

function fetch(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode !== 200) { reject(new Error(`HTTP ${res.statusCode}`)); return; }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      res.on('error', reject);
    }).on('error', reject);
  });
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function main() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  const catalog = JSON.parse(fs.readFileSync('/tmp/catalog.json', 'utf8'));
  const items = decrypt(catalog, './data/catalog.json');
  console.log(`Total papers: ${items.length}`);

  // 并发下载（每次 8 个并发）
  const allPapers = [];
  const batchSize = 8;
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const results = await Promise.allSettled(batch.map(async (item) => {
      const url = `${BASE}/data/papers/${item.id}.json`;
      const resourcePath = `./data/papers/${item.id}.json`;
      const raw = await fetch(url);
      const envelope = JSON.parse(raw);
      const paper = decrypt(envelope, resourcePath);
      return paper;
    }));
    results.forEach((r, j) => {
      if (r.status === 'fulfilled') {
        allPapers.push(r.value);
      } else {
        console.error(`Failed [${i + j}] ${batch[j].id}:`, r.reason.message);
      }
    });
    console.log(`Progress: ${Math.min(i + batchSize, items.length)}/${items.length} downloaded, ${allPapers.length} OK`);
    await sleep(200); // 礼貌等待
  }

  console.log(`\nTotal decoded: ${allPapers.length}/${items.length}`);

  // 按年和套数组织
  const byExamYear = {};
  for (const p of allPapers) {
    // id 格式: cet6-passage-202606-s2 or cet4-news-202512-s1
    const match = p.id.match(/^(cet[46])-([a-z]+)-(\d{6})-s(\d)$/);
    if (!match) continue;
    const [, exam, category, ym, set] = match;
    const year = parseInt(ym.slice(0, 4));
    const month = parseInt(ym.slice(4, 6));
    const season = month === 6 ? 'June' : 'December';
    const key = `${exam}-${year}-${season}-s${set}`;
    if (!byExamYear[key]) byExamYear[key] = { exam, year, season, set: parseInt(set), sections: {} };
    byExamYear[key].sections[category] = p;
  }

  console.log(`\nGrouped sets: ${Object.keys(byExamYear).length}`);

  // 统计每套真题的完整性
  const completeSets = [];
  for (const [key, val] of Object.entries(byExamYear)) {
    const cats = Object.keys(val.sections);
    // 一套完整真题至少有 news, conversation, passage
    const hasAll = cats.includes('news') && cats.includes('conversation') && cats.includes('passage');
    completeSets.push({ key, ...val, categories: cats, complete: hasAll });
  }

  console.log(`Complete sets (news+conv+passage): ${completeSets.filter(s => s.complete).length}`);
  console.log(`Sample sets:`);
  completeSets.slice(0, 5).forEach(s => {
    console.log(`  ${s.key}: ${s.categories.join(', ')}`);
  });

  // 保存所有 papers 数据为 JSON
  fs.writeFileSync(path.join(OUT_DIR, 'all-papers.json'), JSON.stringify(allPapers, null, 2));
  fs.writeFileSync(path.join(OUT_DIR, 'sets-index.json'), JSON.stringify(completeSets.map(s => ({
    key: s.key,
    exam: s.exam,
    year: s.year,
    season: s.season,
    set: s.set,
    categories: s.categories,
    complete: s.complete,
  })), null, 2));

  console.log(`\nSaved to ${OUT_DIR}/all-papers.json and sets-index.json`);

  // 测试音频 URL 可达性
  console.log('\nTesting audio URL accessibility...');
  const testAudio = `${AUDIO_BASE}/${allPapers[0].audioPath}`;
  console.log('Test URL:', testAudio);
  await new Promise((resolve) => {
    https.request(testAudio, { method: 'HEAD', headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      console.log(`HEAD response: ${res.statusCode}`);
      console.log('Content-Type:', res.headers['content-type']);
      console.log('Content-Length:', res.headers['content-length']);
      resolve();
    }).on('error', (e) => { console.error('HEAD error:', e.message); resolve(); }).end();
  });
}

main().catch(console.error);
