// 批量下载并解密 NanguaEnglish 的所有 papers
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');

const PASSPHRASE = 'zyy20269';
const ITERATIONS = 150000;
const KEY_LENGTH = 32;
const ALGO = 'aes-256-gcm';
const BASE = 'https://www.bilibilitoy.com/toy/NanguaEnglish/40626540251136-v23287';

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
      if (res.statusCode !== 200) { reject(new Error(`HTTP ${res.statusCode} for ${url}`)); return; }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function main() {
  // 1. 已有 catalog
  const catalog = JSON.parse(fs.readFileSync('/tmp/catalog.json', 'utf8'));
  const items = decrypt(catalog, './data/catalog.json');
  console.log(`Catalog: ${items.length} items`);
  fs.writeFileSync('/tmp/catalog-decoded.json', JSON.stringify(items, null, 2));

  // 统计
  const byExam = {};
  const byCategory = {};
  for (const it of items) {
    byExam[it.exam] = (byExam[it.exam] || 0) + 1;
    byCategory[it.category] = (byCategory[it.category] || 0) + 1;
  }
  console.log('By exam:', byExam);
  console.log('By category:', byCategory);

  // 2. 抽样下载前 5 个 paper 看结构
  console.log('\nFetching 5 sample papers...');
  for (let i = 0; i < 5; i++) {
    const item = items[i];
    const url = `${BASE}/data/papers/${item.id}.json`;
    const resourcePath = `./data/papers/${item.id}.json`;
    try {
      const raw = await fetch(url);
      const envelope = JSON.parse(raw);
      const paper = decrypt(envelope, resourcePath);
      console.log(`\n=== Paper ${i+1}: ${item.id} ===`);
      console.log('Keys:', Object.keys(paper));
      console.log('Title:', paper.title || item.title);
      console.log('Audio path:', paper.audioPath || item.audioPath);
      if (paper.sections) console.log('Sections count:', paper.sections.length);
      if (paper.questions) console.log('Questions count:', paper.questions.length);
      console.log('Full sample:', JSON.stringify(paper, null, 2).slice(0, 1500));
      fs.writeFileSync(`/tmp/paper-${i+1}.json`, JSON.stringify(paper, null, 2));
    } catch (e) {
      console.error(`Failed paper ${item.id}:`, e.message);
    }
  }
}

main().catch(console.error);
