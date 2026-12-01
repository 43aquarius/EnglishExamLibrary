"""校验 src/lib/real-exam-pdfs.ts 中索引的每个 PDF 是否真实存在于 upload/cet6_share/ 下。"""
import os
import re
import sys
from urllib.parse import unquote

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'upload', 'cet6_share')
INDEX = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'lib', 'real-exam-pdfs.ts')

src = open(INDEX, encoding='utf-8').read()
urls = re.findall(r'url:\s*"(\/api\/real-pdf\/[^"]+)"', src)

missing, ok = [], 0
for u in urls:
    rel = unquote(u[len('/api/real-pdf/'):])
    full = os.path.join(ROOT, rel)
    if os.path.isfile(full):
        ok += 1
    else:
        missing.append((u, full))

print(f"index entries: {len(urls)}  found on disk: {ok}  missing: {len(missing)}")
for u, full in missing:
    print("  MISSING:", u)
    folder = os.path.dirname(full)
    if os.path.isdir(folder):
        print("    folder has:", os.listdir(folder)[:6])
    else:
        print("    folder missing:", folder)
sys.exit(1 if missing else 0)
