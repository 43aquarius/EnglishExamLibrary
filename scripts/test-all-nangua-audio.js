// 全面测试所有 Nangua 音频文件，生成可用性映射表
const fs = require('fs');
const https = require('https');

const AUDIO_BASE_NANGUA = 'https://nanguaenglish.top';
const AUDIO_BASE_BILIBILI = 'https://www.bilibilitoy.com/toy/NanguaEnglish/40626540251136-v23287';

function head(url) {
  return new Promise((resolve) => {
    https.request(url, { method: 'HEAD', headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 10000 }, (res) => {
      resolve(res.statusCode === 200);
    }).on('error', () => resolve(false)).on('timeout', function() { this.destroy(); resolve(false); }).end();
  });
}

function resolveUrl(audioPath) {
  if (!audioPath) return '';
  if (/^https?:\/\//.test(audioPath)) return audioPath;
  if (audioPath.startsWith('/static/')) return `${AUDIO_BASE_NANGUA}${audioPath}`;
  return `${AUDIO_BASE_BILIBILI}/${audioPath}`;
}

async function main() {
  const index = JSON.parse(fs.readFileSync('/home/z/my-project/public/nangua-data/index.json', 'utf8'));
  const availability = {}; // key -> [available paper ids]
  const allPaperIds = {};  // key -> [all paper ids]

  let tested = 0;
  let totalOk = 0;
  let totalFail = 0;

  for (const set of index) {
    const key = set.key;
    const data = JSON.parse(fs.readFileSync(`/home/z/my-project/public/nangua-data/${key}.json`, 'utf8'));
    availability[key] = [];
    allPaperIds[key] = [];

    for (const paper of data.papers) {
      allPaperIds[key].push(paper.id);
      const url = resolveUrl(paper.audioPath);
      const ok = await head(url);
      if (ok) {
        availability[key].push(paper.id);
        totalOk++;
      } else {
        totalFail++;
      }
      tested++;
      if (tested % 50 === 0) console.log(`  tested ${tested}... OK=${totalOk} FAIL=${totalFail}`);
    }
  }

  console.log(`\nTotal: ${tested} tested, ${totalOk} OK, ${totalFail} FAIL`);

  // 统计每个 set 的可用性
  const setStats = {};
  for (const key of Object.keys(availability)) {
    const avail = availability[key].length;
    const total = allPaperIds[key].length;
    setStats[key] = { available: avail, total, fullyAvailable: avail === total };
  }

  const fullyAvail = Object.values(setStats).filter(s => s.fullyAvailable).length;
  const partialAvail = Object.values(setStats).filter(s => s.available > 0 && !s.fullyAvailable).length;
  const noAvail = Object.values(setStats).filter(s => s.available === 0).length;

  console.log(`\nSet availability:`);
  console.log(`  Fully available (all sections): ${fullyAvail}`);
  console.log(`  Partially available: ${partialAvail}`);
  console.log(`  No audio available: ${noAvail}`);

  // 列出没有音频的 sets
  console.log(`\nSets with NO audio:`);
  for (const [key, s] of Object.entries(setStats)) {
    if (s.available === 0) console.log(`  ${key}`);
  }

  // 列出部分可用的 sets
  console.log(`\nSets with PARTIAL audio:`);
  for (const [key, s] of Object.entries(setStats)) {
    if (s.available > 0 && !s.fullyAvailable) console.log(`  ${key}: ${s.available}/${s.total}`);
  }

  // 保存映射表
  fs.writeFileSync('/home/z/my-project/public/nangua-data/audio-availability.json', JSON.stringify(availability, null, 2));
  console.log(`\nSaved availability map to public/nangua-data/audio-availability.json`);
}

main().catch(console.error);
