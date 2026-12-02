// 校验听力拆篇：每套题应拆成 六级 7 篇 / 四级 8 篇，且 25 题全部归属到某一篇
// 用法: 先 tsc 转译 nangua-integration.ts 到 /tmp/nt，再 node scripts/verify_listening_pieces.js /tmp/nt
const fs = require('fs');
const path = require('path');

const modDir = process.argv[2] || '/tmp/nt';
const { detectListeningPieces } = require(path.join(modDir, 'nangua-integration.js'));
const dataDir = path.join(__dirname, '..', 'public', 'nangua-data');
const files = fs.readdirSync(dataDir).filter((f) => /^cet[46]-\d{4}-(June|December)-s[123]\.json$/.test(f)).sort();

let bad = 0;
const summary = {};
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));
  const order = ['news', 'conversation', 'passage', 'lecture'];
  const papers = [...d.papers].sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
  let pieces = 0;
  const qNums = [];
  const detail = [];
  for (const p of papers) {
    const pcs = detectListeningPieces(p);
    pieces += pcs.length || 1;
    for (const pc of pcs) for (let q = pc.qFrom; q <= pc.qTo; q++) qNums.push(q);
    detail.push(`${p.category}:${pcs.length || 1}`);
    for (const pc of pcs) {
      if (!(pc.end > pc.start)) { console.log(`  BAD RANGE ${f} ${pc.labelEn} ${pc.start}-${pc.end}`); bad++; }
    }
  }
  qNums.sort((a, b) => a - b);
  const ok = pieces === (d.papers[0].exam === 'cet6' ? 7 : 8) && qNums.length === 25 && qNums.every((q, i) => q === i + 1);
  const key = `${d.papers[0].exam}-${pieces}`;
  summary[key] = (summary[key] || 0) + 1;
  if (!ok) { console.log(`  MISMATCH ${f}: pieces=${pieces} q=${qNums.length} [${detail.join(', ')}] nums=${qNums.join(',')}`); bad++; }
}
console.log('summary (exam-pieces: sets):', summary);
console.log(bad === 0 ? 'ALL OK' : `PROBLEMS: ${bad}`);
process.exit(bad === 0 ? 0 : 1);
