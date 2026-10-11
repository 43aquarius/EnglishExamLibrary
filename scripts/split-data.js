// 拆分 all-papers.json 为每套真题一个文件，放到 public 目录
const fs = require('fs');
const path = require('path');

const allPapers = require('/home/z/my-project/src/lib/nangua-data/all-papers.json');

// 按 set 分组
const groups = {};
for (const p of allPapers) {
  const m = p.id.match(/^(cet[46])-([a-z]+)-(\d{6})-s(\d)$/);
  if (!m) continue;
  const [, exam, , ym, setStr] = m;
  const year = parseInt(ym.slice(0, 4));
  const month = parseInt(ym.slice(4, 6));
  const season = month === 6 ? 'June' : 'December';
  const set = parseInt(setStr);
  const key = `${exam}-${year}-${season}-s${set}`;
  if (!groups[key]) groups[key] = [];
  groups[key].push(p);
}

const outDir = '/home/z/my-project/public/nangua-data';
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

// 写入每个 set 的文件
let count = 0;
for (const [key, papers] of Object.entries(groups)) {
  const filePath = path.join(outDir, `${key}.json`);
  fs.writeFileSync(filePath, JSON.stringify({ key, papers }));
  count++;
}

// 写入索引文件
const index = Object.keys(groups).map((key) => {
  const [exam, year, season, setStr] = key.split('-');
  return {
    key,
    exam,
    year: parseInt(year),
    season,
    set: parseInt(setStr.replace('s', '')),
    paperCount: groups[key].length,
    categories: groups[key].map((p) => p.category),
  };
});
fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(index, null, 2));

console.log(`Split into ${count} set files`);
console.log(`Index: ${index.length} entries`);
console.log('Sample:', index.slice(0, 3));
