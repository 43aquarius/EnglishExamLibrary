"""修复 2026 年 6 月四级数据：
1. 把解密得到的 cet4-news-202606-s1 篇章补入 cet4-2026-June-s1.json（原本缺新闻报道 7 题）
2. 把 2026 年四级 5 篇的失效相对音频路径 audio/... 改为 nanguaenglish.top 的 /static/ 真实路径
3. 重建 index.json（paperCount / questionCount / categories / complete）
用法: python3 scripts/fix_2026_cet4_data.py /tmp/p_cet4-news-202606-s1.json
"""
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'public', 'nangua-data')
NEWS_FILE = sys.argv[1] if len(sys.argv) > 1 else '/tmp/p_cet4-news-202606-s1.json'
CATEGORY_WORD = {'news': 'news', 'conversation': 'long_dialogue', 'passage': 'passage', 'lecture': 'lecture'}
KEEP_KEYS = ['id', 'exam', 'scope', 'category', 'categoryName', 'title', 'duration', 'questions', 'sentences', 'questionCount', 'audioPath']


def load(name):
    with open(os.path.join(DATA, name), encoding='utf-8') as f:
        return json.load(f)


def save(name, data):
    with open(os.path.join(DATA, name), 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


# 1. 补齐缺失的新闻篇
s1 = load('cet4-2026-June-s1.json')
if any(p['id'] == 'cet4-news-202606-s1' for p in s1['papers']):
    print('news paper already present, skip')
else:
    news = json.load(open(NEWS_FILE, encoding='utf-8'))
    news = {k: news[k] for k in KEEP_KEYS if k in news}
    # 其他文件的篇章顺序为 passage, news, conversation，这里保持一致
    ids = [p['id'] for p in s1['papers']]
    pos = next((i + 1 for i, pid in enumerate(ids) if 'passage' in pid), len(ids))
    s1['papers'].insert(pos, news)
    save('cet4-2026-June-s1.json', s1)
    print(f"inserted {news['id']} ({len(news['questions'])} q, {len(news['sentences'])} sentences) into cet4-2026-June-s1.json")

# 2. 修正 2026 年四级音频路径
import re
fixed = 0
for path in sorted(glob.glob(os.path.join(DATA, 'cet4-2026-*.json'))):
    d = load(os.path.basename(path))
    changed = False
    for p in d['papers']:
        m = re.match(r'^audio/(cet[46])-(news|conversation|passage|lecture)-(\d{4})(\d{2})-s([123])\.m4a$', p.get('audioPath', ''))
        if m:
            exam, cat, yyyy, mm, setno = m.groups()
            p['audioPath'] = f'/static/{exam}/{exam}_{yyyy}_{mm}_set{setno}_{CATEGORY_WORD[cat]}.m4a'
            changed = True
            fixed += 1
            print(f"  audio fixed: {p['id']} -> {p['audioPath']}")
    if changed:
        save(os.path.basename(path), d)
print(f'audio paths fixed: {fixed}')

# 3. 重建 index.json
index = []
for path in sorted(glob.glob(os.path.join(DATA, 'cet[46]-*.json'))):
    key = os.path.basename(path)[:-5]
    m = re.match(r'^(cet[46])-(\d{4})-(June|December)-s([123])$', key)
    if not m:
        continue
    d = load(os.path.basename(path))
    papers = d.get('papers', [])
    order = ['news', 'conversation', 'passage', 'lecture']
    cats = sorted({p['category'] for p in papers}, key=order.index)
    qcount = sum(len(p.get('questions', [])) for p in papers)
    index.append({
        'key': key,
        'exam': m.group(1),
        'year': int(m.group(2)),
        'season': m.group(3),
        'set': int(m.group(4)),
        'paperCount': len(papers),
        'questionCount': qcount,
        'categories': cats,
        'complete': qcount == 25 and len(papers) == 3,
    })
index.sort(key=lambda e: (e['exam'], e['year'], 1 if e['season'] == 'December' else 0, e['set']), reverse=True)
save('index.json', index)
print(f"index.json rebuilt: {len(index)} sets, incomplete: {[e['key'] for e in index if not e['complete']]}")
