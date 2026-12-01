#!/usr/bin/env python3
"""Build a TypeScript index of all real exam PDFs."""
import json
import os
import re
from pathlib import Path

ROOT = "/home/z/my-project/upload/cet6_share"
OUT_TS = "/home/z/my-project/src/lib/real-exam-pdfs.ts"

# Walk all PDFs
entries = []
for dirpath, _, filenames in os.walk(ROOT):
    for fn in sorted(filenames):
        if not fn.lower().endswith(".pdf"):
            continue
        path = os.path.join(dirpath, fn)
        rel = os.path.relpath(path, ROOT)
        # parse year/season/set/type from filename
        year = None
        season = None  # "June" / "December" / "March"
        set_number = None  # 1, 2, 3
        doc_type = None  # "questions" / "analysis" / "combined"
        size = os.path.getsize(path)
        
        # Year patterns: 2015, 2022, 2023, 2024, 2025, 2026
        # in folder name or filename
        text = fn + " " + os.path.basename(dirpath)
        ym = re.search(r"(20\d{2})\D*年?\s*(\d{1,2})?\s*月", text)
        if ym:
            year = int(ym.group(1))
            month = int(ym.group(2)) if ym.group(2) else None
            if month:
                if month in (6,): season = "June"
                elif month in (12,): season = "December"
                elif month in (3,): season = "March"
        else:
            ym2 = re.search(r"(20\d{2})\.(\d{2})", text)
            if ym2:
                year = int(ym2.group(1))
                month = int(ym2.group(2))
                if month == 6: season = "June"
                elif month == 12: season = "December"
                elif month == 3: season = "March"
        
        # Set number
        set_m = re.search(r"第\s*([一二三123])\s*套", text)
        if set_m:
            s = set_m.group(1)
            set_number = {"一":1,"二":2,"三":3,"1":1,"2":2,"3":3}[s]
        
        # Doc type
        if "解析" in fn or "详解" in fn or "答案" in fn:
            doc_type = "analysis"
        elif "真题" in fn or "大学英语六级考试真题" in fn:
            doc_type = "questions"
        else:
            doc_type = "other"
        
        # Override: if "全3套" or "全 3 套" - combined file
        if "全3套" in fn or "全 3 套" in fn or "全3套" in dirpath:
            doc_type = "combined"
            set_number = None  # combined all 3 sets
        
        # 2015年12月 has 卷一/卷二/卷三 instead of 第X套
        if not set_number:
            juan_m = re.search(r"卷\s*([一二三])", fn)
            if juan_m:
                set_number = {"一":1,"二":2,"三":3}[juan_m.group(1)]
        
        entries.append({
            "filename": fn,
            "relativePath": rel.replace("\\", "/"),
            "yearFolder": os.path.basename(dirpath),
            "year": year,
            "season": season,
            "setNumber": set_number,
            "docType": doc_type,
            "sizeBytes": size,
            "sizeMB": round(size / 1024 / 1024, 2),
        })

# Stats
print(f"Total PDFs: {len(entries)}")
by_year = {}
for e in entries:
    k = f"{e['year']}-{e['season']}"
    by_year.setdefault(k, []).append(e)
print("\n=== By year-season ===")
for k in sorted(by_year.keys()):
    items = by_year[k]
    print(f"  {k}: {len(items)} PDFs")

# Write TS file
lines = []
lines.append("// ============================================================")
lines.append("// 真题 PDF 资源索引（来自夸克网盘分享「英语六级历年真题答案更新至2026年6月」）")
lines.append("// 共 53 个 PDF，665MB，覆盖 2015-2026 年 CET-6 真题+解析")
lines.append("// ============================================================")
lines.append("")
lines.append("export interface RealExamPdf {")
lines.append("  filename: string")
lines.append("  relativePath: string       // 相对 /upload/cet6_share/ 的路径")
lines.append("  yearFolder: string")
lines.append("  year: number | null")
lines.append("  season: 'June' | 'December' | 'March' | null")
lines.append("  setNumber: 1 | 2 | 3 | null   // null = 合并全3套")
lines.append("  docType: 'questions' | 'analysis' | 'combined' | 'other'")
lines.append("  sizeBytes: number")
lines.append("  sizeMB: number")
lines.append("  url: string                  // 通过 /api/real-pdf/ 流式访问")
lines.append("}")
lines.append("")
lines.append("export const realExamPdfs: RealExamPdf[] = [")

for e in sorted(entries, key=lambda x: (x["year"] or 0, x["season"] or "", x["setNumber"] or 0, x["docType"])):
    rel = e["relativePath"]
    url = f"/api/real-pdf/{rel}"
    lines.append("  {")
    lines.append(f"    filename: {json.dumps(e['filename'], ensure_ascii=False)},")
    lines.append(f"    relativePath: {json.dumps(rel, ensure_ascii=False)},")
    lines.append(f"    yearFolder: {json.dumps(e['yearFolder'], ensure_ascii=False)},")
    lines.append(f"    year: {e['year'] if e['year'] else 'null'},")
    lines.append(f"    season: {json.dumps(e['season']) if e['season'] else 'null'},")
    lines.append(f"    setNumber: {e['setNumber'] if e['setNumber'] else 'null'},")
    lines.append(f"    docType: {json.dumps(e['docType'])},")
    lines.append(f"    sizeBytes: {e['sizeBytes']},")
    lines.append(f"    sizeMB: {e['sizeMB']},")
    lines.append(f"    url: {json.dumps(url, ensure_ascii=False)},")
    lines.append("  },")
lines.append("]")
lines.append("")
lines.append("// ============================================================")
lines.append("// 查询工具：根据 (year, season, setNumber, docType) 找 PDF")
lines.append("// ============================================================")
lines.append("")
lines.append("export function findRealPdf(")
lines.append("  year: number,")
lines.append("  season: 'June' | 'December' | 'March',")
lines.append("  setNumber: 1 | 2 | 3,")
lines.append("  docType: 'questions' | 'analysis' | 'combined',")
lines.append("): RealExamPdf | undefined {")
lines.append("  return realExamPdfs.find(p =>")
lines.append("    p.year === year &&")
lines.append("    p.season === season &&")
lines.append("    (p.setNumber === setNumber || p.setNumber === null) &&")
lines.append("    p.docType === docType")
lines.append("  )")
lines.append("}")
lines.append("")
lines.append("export function findPdfsForExam(")
lines.append("  year: number,")
lines.append("  season: 'June' | 'December' | 'March',")
lines.append("  setNumber: 1 | 2 | 3,")
lines.append("): { questions?: RealExamPdf; analysis?: RealExamPdf; combined?: RealExamPdf } {")
lines.append("  return {")
lines.append("    questions: findRealPdf(year, season, setNumber, 'questions'),")
lines.append("    analysis: findRealPdf(year, season, setNumber, 'analysis'),")
lines.append("    combined: findRealPdf(year, season, setNumber, 'combined'),")
lines.append("  }")
lines.append("}")
lines.append("")
lines.append("// 按年份分组")
lines.append("export function getPdfsByYear(): Record<string, RealExamPdf[]> {")
lines.append("  const groups: Record<string, RealExamPdf[]> = {}")
lines.append("  for (const p of realExamPdfs) {")
lines.append("    const key = `${p.year ?? '未知'}-${p.season ?? '未知'}`")
lines.append("    ;(groups[key] ??= []).push(p)")
lines.append("  }")
lines.append("  return groups")
lines.append("}")
lines.append("")
lines.append("// 总览统计")
lines.append("export const realPdfStats = {")
lines.append(f"  totalFiles: {len(entries)},")
lines.append(f"  totalSizeMB: {round(sum(e['sizeBytes'] for e in entries) / 1024 / 1024, 2)},")
lines.append(f"  yearsCovered: {sorted(set(e['year'] for e in entries if e['year']))},")
lines.append(f"  seasonsCovered: {sorted(set(e['season'] for e in entries if e['season']))},")
lines.append("}")

with open(OUT_TS, "w") as f:
    f.write("\n".join(lines))

print(f"\n✅ Written {OUT_TS}")
print(f"   {len(entries)} PDFs indexed")
print(f"   Total size: {sum(e['sizeBytes'] for e in entries) / 1024 / 1024:.2f} MB")
