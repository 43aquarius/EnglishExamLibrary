// 批量测试所有真题音频 URL 的可访问性
const fs = require('fs');
const https = require('https');
const http = require('http');

const AUDIO_BASE_NANGUA = 'https://www.bilibilitoy.com/toy/NanguaEnglish/40626540251136-v23287';
const JSDELIVR = 'https://cdn.jsdelivr.net/gh';
const YOYO = 'https://yoyo-checknow.github.io';

function head(url) {
  return new Promise((resolve) => {
    const mod = url.startsWith('https') ? https : http;
    const req = mod.request(url, { method: 'HEAD', headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 15000 }, (res) => {
      resolve({ status: res.statusCode, contentType: res.headers['content-type'], contentLength: res.headers['content-length'] });
    });
    req.on('error', (e) => resolve({ status: 0, error: e.message }));
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, error: 'timeout' }); });
    req.end();
  });
}

async function testNangua() {
  console.log('=== Testing NanguaEnglish audio URLs ===');
  const index = JSON.parse(fs.readFileSync('/home/z/my-project/public/nangua-data/index.json', 'utf8'));
  console.log(`Total Nangua sets: ${index.length}`);

  const ok = [];
  const fail = [];
  let tested = 0;

  // 测试每个 set 的第一段音频
  for (const set of index.slice(0, 30)) { // 先测前30个
    // 需要读取 set 文件获取 audioPath
    const key = set.key;
    try {
      const data = JSON.parse(fs.readFileSync(`/home/z/my-project/public/nangua-data/${key}.json`, 'utf8'));
      const firstPaper = data.papers[0];
      if (firstPaper) {
        const url = `${AUDIO_BASE_NANGUA}/${firstPaper.audioPath}`;
        const res = await head(url);
        if (res.status === 200) ok.push(key);
        else fail.push({ key, url, status: res.status, error: res.error });
        tested++;
        if (tested % 10 === 0) console.log(`  tested ${tested}...`);
      }
    } catch (e) {
      fail.push({ key, error: e.message });
    }
  }

  console.log(`\nNangua results (first 30): OK=${ok.length}, FAIL=${fail.length}`);
  if (fail.length > 0) {
    console.log('Failed URLs:');
    fail.slice(0, 10).forEach(f => console.log(`  [${f.status || f.error}] ${f.key}: ${f.url || ''}`));
  }
  return { ok, fail };
}

async function testGitHub() {
  console.log('\n=== Testing GitHub audio URLs ===');

  // ecator/cet4-spark
  console.log('\n--- ecator/cet4-spark ---');
  const cet4Files = [
    { year: 2014, month: 6, set: '一', ext: '.mp3' },
    { year: 2014, month: 6, set: '二', ext: '.mp3' },
    { year: 2014, month: 6, set: '三', ext: '.mp3' },
    { year: 2014, month: 12, set: '一', ext: '.mp3' },
    { year: 2014, month: 12, set: '二', ext: '.mp3' },
    { year: 2014, month: 12, set: '三', ext: '.mp3' },
    { year: 2015, month: 6, set: '一', ext: '.mp3' },
    { year: 2015, month: 6, set: '二', ext: '.mp3' },
    { year: 2015, month: 6, set: '三', ext: '.mp3' },
    { year: 2015, month: 12, set: '一', ext: '.mp3' },
    { year: 2015, month: 12, set: '二', ext: '.MP3' }, // 大写
    { year: 2015, month: 12, set: '三', ext: '.mp3' },
  ];

  const ghCet4Ok = [], ghCet4Fail = [];
  for (const f of cet4Files) {
    const url = `${JSDELIVR}/ecator/cet4-spark@master/12套真题音频/${f.year}年${f.month}月四级真题（${f.set}）${f.ext}`;
    const res = await head(url);
    if (res.status === 200) ghCet4Ok.push(`${f.year}-${f.month}-${f.set}`);
    else ghCet4Fail.push({ name: `${f.year}-${f.month}-${f.set}`, status: res.status, error: res.error });
  }
  console.log(`ecator/cet4-spark: OK=${ghCet4Ok.length}/${cet4Files.length}`);
  if (ghCet4Fail.length > 0) {
    console.log('Failed:');
    ghCet4Fail.forEach(f => console.log(`  [${f.status || f.error}] ${f.name}`));
  }

  // ecator/cet6-youdaoxuetang-whole
  console.log('\n--- ecator/cet6-youdaoxuetang-whole ---');
  const cet6Files = [
    { year: 2014, month: 12, set: '一', ext: '.mp3' },
    { year: 2014, month: 12, set: '二', ext: '.MP3' },
    { year: 2014, month: 12, set: '三', ext: '.MP3' },
    { year: 2015, month: 6, set: '一', ext: '.mp3' },
    { year: 2015, month: 6, set: '二', ext: '.MP3' },
    { year: 2015, month: 6, set: '三', ext: '.mp3' },
    { year: 2015, month: 12, set: '一', ext: '.mp3' },
    { year: 2015, month: 12, set: '二', ext: '.MP3' },
    { year: 2015, month: 12, set: '三', ext: '.MP3' },
    { year: 2016, month: 6, set: '一', ext: '.mp3' },
    { year: 2016, month: 6, set: '二', ext: '.mp3' },
  ];

  const ghCet6Ok = [], ghCet6Fail = [];
  for (const f of cet6Files) {
    const url = `${JSDELIVR}/ecator/cet6-youdaoxuetang-whole@master/六级真题听力音频/${f.year}年${f.month}月六级真题（${f.set}）${f.ext}`;
    const res = await head(url);
    if (res.status === 200) ghCet6Ok.push(`${f.year}-${f.month}-${f.set}`);
    else ghCet6Fail.push({ name: `${f.year}-${f.month}-${f.set}`, status: res.status, error: res.error });
  }
  console.log(`ecator/cet6: OK=${ghCet6Ok.length}/${cet6Files.length}`);
  if (ghCet6Fail.length > 0) {
    console.log('Failed:');
    ghCet6Fail.forEach(f => console.log(`  [${f.status || f.error}] ${f.name}`));
  }

  // YoYo-CheckNow
  console.log('\n--- YoYo-CheckNow ---');
  const yoyoPapers = [
    '2022年06月六级真题(第1套)',
    '2021年12月六级真题(第1套)',
    '2021年06月六级真题(第1套)',
    '2020年12月六级真题(第1套)',
    '2020年09月六级真题(第1套)',
    '2019年12月六级真题(第1套)',
    '2022年06月四级真题(第1套)',
    '2021年12月四级真题(第1套)',
    '2021年06月四级真题(第1套)',
    '2020年12月四级真题(第1套)',
    '2020年09月四级真题(第1套)',
    '2019年12月四级真题(第1套)',
  ];
  const yoyoOk = [], yoyoFail = [];
  for (const name of yoyoPapers) {
    const url = `${YOYO}/${name}.mp3`;
    const res = await head(url);
    if (res.status === 200) yoyoOk.push(name);
    else yoyoFail.push({ name, status: res.status, error: res.error });
  }
  console.log(`YoYo: OK=${yoyoOk.length}/${yoyoPapers.length}`);
  if (yoyoFail.length > 0) {
    console.log('Failed:');
    yoyoFail.forEach(f => console.log(`  [${f.status || f.error}] ${f.name}`));
  }

  return { ghCet4Ok, ghCet4Fail, ghCet6Ok, ghCet6Fail, yoyoOk, yoyoFail };
}

async function main() {
  const nangua = await testNangua();
  const github = await testGitHub();

  console.log('\n=== SUMMARY ===');
  console.log(`Nangua (first 30): ${nangua.ok.length} OK, ${nangua.fail.length} FAIL`);
  console.log(`GitHub cet4-spark: ${github.ghCet4Ok.length} OK, ${github.ghCet4Fail.length} FAIL`);
  console.log(`GitHub cet6-youdao: ${github.ghCet6Ok.length} OK, ${github.ghCet6Fail.length} FAIL`);
  console.log(`YoYo: ${github.yoyoOk.length} OK, ${github.yoyoFail.length} FAIL`);
}

main().catch(console.error);
