"""全面审计试卷对应关系：
1. 每个听力 JSON：文件名 key ↔ paper.id / audioPath / title / exam 字段 ↔ 题目编号 / 答案 / 时间戳范围
2. index.json ↔ 实际文件
3. real-exam-pdfs.ts 中的 year/season/set 元数据 ↔ 文件夹与文件名
4. 跨套题重复检测（同题干 / 同音频路径出现在不同套）
5. 抽样探测音频 URL 是否可达
"""
import glob
import json
import os
import re
import sys
import time
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import unquote
from urllib.request import Request, urlopen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'public', 'nangua-data')
PDF_ROOT = os.path.join(ROOT, 'upload', 'cet6_share')
SEASON_MM = {'June': '06', 'December': '12', 'March': '03'}
AUDIO_BASE = {
    '/static/': 'https://nanguaenglish.top',
    'audio/': 'https://www.bilibilitoy.com/toy/NanguaEnglish/40626540251136-v23287/',
}
problems = []  # (severity, key, message)
notes = []


def P(sev, key, msg):
    problems.append((sev, key, msg))


def resolve(path):
    if re.match(r'^https?://', path):
        return path
    for prefix, base in AUDIO_BASE.items():
        if path.startswith(prefix):
            return base + path
    return path


# ---------- 1. 听力 JSON ----------
files = sorted(glob.glob(os.path.join(DATA, 'cet*-*.json')))
key_re = re.compile(r'^(cet[46])-(\d{4})-(June|December|March)-s([123])$')
stem_owner = defaultdict(set)
audio_owner = defaultdict(set)
sets_summary = []
for f in files:
    key = os.path.basename(f)[:-5]
    m = key_re.match(key)
    if not m:
        P('HIGH', key, '文件名不符合 key 规范')
        continue
    exam, year, season, setno = m.group(1), int(m.group(2)), m.group(3), int(m.group(4))
    mm = SEASON_MM[season]
    d = json.load(open(f, encoding='utf-8'))
    papers = d.get('papers', [])
    if not papers:
        P('HIGH', key, '没有 papers')
        continue
    total_q = 0
    qnums = []
    for p in papers:
        pid = p.get('id', '')
        # id 应包含 yyyyYYmm 与 s{set}（如 -202606-s1）
        if f'-{year}{mm}-s{setno}' not in pid and f'-{year % 100:02d}{mm}-s{setno}' not in pid:
            P('HIGH', key, f'paper.id 与文件名不一致: {pid}')
        if p.get('exam') != exam:
            P('HIGH', key, f'paper.exam={p.get("exam")} 与文件名不一致')
        ap = p.get('audioPath', '')
        # 音频路径应包含 yyyy_mm 或 yymm 与 set 号
        ok_ap = (f'_{year}_{mm}_set{setno}' in ap) or (f'-{year % 100:02d}{mm}-s{setno}' in ap)
        if not ok_ap:
            P('HIGH', key, f'audioPath 与文件名不一致: {ap} (paper {pid})')
        audio_owner[ap].add(key)
        title = p.get('title', '')
        if str(year) not in title:
            P('MEDIUM', key, f'paper.title 不含年份: {title!r}')
        dur = float(p.get('duration') or 0)
        qs = p.get('questions', [])
        if not qs:
            P('HIGH', key, f'paper {pid} 没有题目')
        for q in qs:
            total_q += 1
            qnums.append(q.get('num'))
            if len(q.get('options') or []) != 4:
                P('MEDIUM', key, f'Q{q.get("num")} 选项数≠4')
            if q.get('answer') not in ('A', 'B', 'C', 'D'):
                P('HIGH', key, f'Q{q.get("num")} 答案异常: {q.get("answer")!r}')
            if not (q.get('stem') or '').strip():
                P('MEDIUM', key, f'Q{q.get("num")} 题干为空')
            st = q.get('start')
            if isinstance(st, (int, float)) and dur > 0 and not (0 <= st <= dur + 2):
                P('HIGH', key, f'Q{q.get("num")} start={st} 超出音频时长 {dur:.1f}s')
            sents = p.get('sentences') or []
            for si in q.get('answerSentenceIndices') or []:
                if not (0 <= si < len(sents)):
                    P('MEDIUM', key, f'Q{q.get("num")} answerSentenceIndex {si} 超出句数 {len(sents)}')
            stem_owner[(q.get('stem') or '').strip().lower()].add(key)
        # 逐句时间戳单调性
        prev_end = -1.0
        timed = 0
        for s in sents:
            if isinstance(s, dict) and isinstance(s.get('start'), (int, float)):
                timed += 1
                if not (s['start'] >= prev_end - 0.05):
                    P('MEDIUM', key, f'逐句时间戳非单调: start={s["start"]} < prev_end={prev_end} (paper {pid})')
                if isinstance(s.get('end'), (int, float)):
                    if s['end'] < s['start']:
                        P('MEDIUM', key, f'逐句 end<start: {s} (paper {pid})')
                    prev_end = s['end']
                else:
                    prev_end = s['start']
        if p.get('questionCount') != len(qs):
            P('LOW', key, f'questionCount={p.get("questionCount")} ≠ 实际 {len(qs)} (paper {pid})')
        if timed == 0:
            notes.append((key, pid, '无逐句时间戳'))
        elif timed < len(sents):
            P('LOW', key, f'逐句时间戳不完整 {timed}/{len(sents)} (paper {pid})')
    # 题目编号：按题型顺序（news→conversation→passage→lecture）排序后应为 1..N 连续
    order = {'news': 0, 'conversation': 1, 'passage': 2, 'lecture': 3}
    sorted_nums = [q.get('num') for p in sorted(papers, key=lambda x: order.get(x.get('category'), 9)) for q in p.get('questions', [])]
    if sorted_nums != list(range(1, len(sorted_nums) + 1)):
        P('MEDIUM', key, f'按题型排序后题目编号不连续: {sorted_nums}')
    expected = 25
    if total_q != expected:
        P('HIGH', key, f'题目总数 {total_q} ≠ {expected}（套题不完整）')
    sets_summary.append((key, len(papers), total_q))

# ---------- 2. index.json ----------
index = json.load(open(os.path.join(DATA, 'index.json'), encoding='utf-8'))
idx_keys = {e['key'] for e in index}
file_keys = {os.path.basename(f)[:-5] for f in files}
for k in sorted(file_keys - idx_keys):
    P('HIGH', k, 'index.json 缺少该条目')
for k in sorted(idx_keys - file_keys):
    P('HIGH', k, 'index.json 有条目但文件不存在')
for e in index:
    m = key_re.match(e['key'])
    if m and (e.get('exam') != m.group(1) or e.get('year') != int(m.group(2)) or e.get('season') != m.group(3) or e.get('set') != int(m.group(4))):
        P('HIGH', e['key'], f'index 元数据不一致: {e}')

# ---------- 3. PDF 索引 ----------
src = open(os.path.join(ROOT, 'src', 'lib', 'real-exam-pdfs.ts'), encoding='utf-8').read()
entries = re.findall(r'filename:\s*"([^"]+)",\s*relativePath:\s*"([^"]+)",\s*yearFolder:\s*"([^"]+)",\s*year:\s*(\d{4}),\s*season:\s*"(\w+)",\s*setNumber:\s*(\d),\s*docType:\s*"(\w+)"', src)
notes.append(('pdf-index', len(entries), '条目'))
for fname, rel, folder, year, season, setno, doctype in entries:
    if not os.path.isfile(os.path.join(PDF_ROOT, unquote(rel))):
        P('HIGH', f'pdf:{fname}', '文件不存在')
    fy = re.search(r'(\d{4})年', folder)
    fm = re.search(r'(\d{1,2})月', folder)
    if not fy or int(fy.group(1)) != int(year):
        P('HIGH', f'pdf:{fname}', f'year={year} 与文件夹 {folder} 不符')
    if fm:
        mm = int(fm.group(1))
        smap = {6: 'June', 12: 'December', 3: 'March'}
        if smap.get(mm) != season:
            P('HIGH', f'pdf:{fname}', f'season={season} 与文件夹月份 {mm} 不符')
    fs = re.search(r'第\s*([123一二三])\s*套|卷([一二三])', fname)
    if fs:
        cn = {'一': 1, '二': 2, '三': 3}
        n = int(fs.group(1)) if fs.group(1) and fs.group(1).isdigit() else cn.get(fs.group(1) or fs.group(2))
        if n and n != int(setno):
            P('HIGH', f'pdf:{fname}', f'set={setno} 与文件名套号 {n} 不符')
    if re.search(r'解析|答案', fname) and doctype == 'questions':
        P('MEDIUM', f'pdf:{fname}', f'文件名含「解析/答案」但 docType={doctype}')
    if not re.search(r'解析|答案', fname) and doctype == 'analysis':
        P('MEDIUM', f'pdf:{fname}', f'文件名不含「解析/答案」但 docType={doctype}')

# ---------- 4. 跨套重复 ----------
for stem, owners in stem_owner.items():
    if len(owners) > 1 and len(stem) > 40:
        P('MEDIUM', ','.join(sorted(owners)), f'同一题干出现在多套: {stem[:60]!r}')
for ap, owners in audio_owner.items():
    if len(owners) > 1:
        P('HIGH', ','.join(sorted(owners)), f'同一音频被多套共用: {ap}')

# ---------- 5. 音频可达性（全量探测，Range 请求） ----------
probe = sorted(file_keys)
AVAIL_OUT = os.path.join(ROOT, 'public', 'nangua-data', 'audio-availability.json')


def probe_url(args):
    key, pid, url = args
    try:
        req = Request(url, method='GET', headers={'Range': 'bytes=0-1023', 'User-Agent': 'Mozilla/5.0'})
        with urlopen(req, timeout=15) as r:
            return key, pid, r.status, r.headers.get('Content-Type', ''), r.headers.get('Content-Length', '')
    except Exception as e:  # noqa
        return key, pid, 'ERR', str(e)[:80], ''


tasks = []
for k in probe:
    d = json.load(open(os.path.join(DATA, k + '.json'), encoding='utf-8'))
    for p in d['papers']:
        tasks.append((k, p['id'], resolve(p['audioPath'])))
t0 = time.time()
availability = {}
with ThreadPoolExecutor(max_workers=12) as ex:
    for key, pid, status, ctype, clen in ex.map(probe_url, tasks):
        ok = status in (200, 206)
        availability.setdefault(key, {})[pid] = ok
        if ok:
            continue
        P('HIGH', key, f'音频不可达 {status} {ctype}: {pid}')
        print(f'  audio BAD {key} {pid} -> {status} {ctype}')
print(f'  (probed {len(tasks)} urls in {time.time() - t0:.1f}s, ok={sum(1 for t in tasks if availability[t[0]].get(t[1]))})')
if '--write-availability' in sys.argv:
    json.dump(availability, open(AVAIL_OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print('  wrote', AVAIL_OUT)

# ---------- 报告 ----------
print('\n===== 套题概览 =====')
for key, np_, nq in sets_summary:
    print(f'  {key:28s} papers={np_} questions={nq}')
print(f'\n===== 问题清单 ({len(problems)}) =====')
order = {'HIGH': 0, 'MEDIUM': 1, 'LOW': 2}
for sev, key, msg in sorted(problems, key=lambda x: (order[x[0]], x[1])):
    print(f'  [{sev}] {key}: {msg}')
print('\n===== 备注 =====')
for n in notes[:40]:
    print('  ', n)
sys.exit(0 if not any(p[0] == 'HIGH' for p in problems) else 1)
