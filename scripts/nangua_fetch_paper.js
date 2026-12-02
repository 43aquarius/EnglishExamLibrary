// 下载并解密 NanguaEnglish 单篇 paper（用于补齐缺失篇章 / 对比数据）
// 用法: node scripts/nangua_fetch_paper.js <paperId> [version=v72297] [outFile]
const fs = require('fs');
const crypto = require('crypto');
const { execFile } = require('child_process');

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

function get(url) {
  // 用 curl --compressed 处理 CDN 的 gzip/br 压缩
  return new Promise((resolve, reject) => {
    execFile('curl', ['-s', '--compressed', '-m', '30', '-A', 'Mozilla/5.0', url], { encoding: 'buffer', maxBuffer: 50 * 1024 * 1024 }, (err, stdout) => {
      if (err) return reject(new Error(`download failed: ${err.message}`));
      resolve(stdout);
    });
  });
}

(async () => {
  const [id, version = 'v72297', outFile] = process.argv.slice(2);
  if (!id) throw new Error('paperId required');
  const base = `https://www.bilibilitoy.com/toy/NanguaEnglish/40626540251136-${version}`;
  const rel = `data/papers/${id}.json`;
  const raw = await get(`${base}/${rel}`);
  const paper = decrypt(JSON.parse(raw.toString('utf8')), `./${rel}`);
  const sentences = paper.sentences || [];
  const timed = sentences.filter((s) => s && typeof s === 'object' && typeof s.start === 'number').length;
  const qTimed = (paper.questions || []).filter((q) => typeof q.start === 'number').length;
  console.log(JSON.stringify({
    id: paper.id, exam: paper.exam, title: paper.title, duration: paper.duration, audioPath: paper.audioPath,
    questions: (paper.questions || []).length, questionsWithStart: qTimed,
    sentences: sentences.length, sentencesTimed: timed,
    keys: Object.keys(paper), qKeys: Object.keys((paper.questions || [])[0] || {}),
    s0: sentences[0], q0: (paper.questions || [])[0],
  }, null, 2));
  if (outFile) fs.writeFileSync(outFile, JSON.stringify(paper, null, 2));
})().catch((e) => { console.error(e.message); process.exit(1); });
