'use client'

// ============================================================
// 题库目录页（参照 ui-moments 图鉴：工具栏 + 滑动下划线标签 + 卡片网格）
// - 「真题听力」只展示 index.json 中真实存在的套题（2016-06 → 2026-06），按年份倒序分组
// - 「笔试专项」为专项题库按组轮换，明确标注不对应某年真题
// - 完成状态来自本地练习记录，不再模拟
// ============================================================

import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useExamStore, type CatalogTab } from '@/lib/store'
import { categoryMeta, getWrittenModules, WRITTEN_PRACTICE_GROUPS, type WrittenSectionKey } from '@/lib/exam-data'
import { listIntensiveSets, type ListeningSetInfo } from '@/lib/nangua-integration'
import { realExamPdfs, findPdfsForExam } from '@/lib/real-exam-pdfs'
import { getRecentRecords, type PracticeRecord } from '@/lib/practice-records'
import type { ExamCategory } from '@/lib/types'
import { AppNav, MarkerTabs, SpotlightCard, WaveBars, SiteFooter, BigStat } from '@/components/ui/moments'
import { BookOpen, GraduationCap, Trophy, Target, ArrowRight, FileText, Headphones, Search } from 'lucide-react'

const iconMap: Record<ExamCategory, typeof BookOpen> = { cet4: BookOpen, cet6: GraduationCap, kaoyan1: Trophy, kaoyan2: Target }
const CATEGORY_LABEL: Record<string, string> = {
  news: '新闻报道',
  conversation: '长对话',
  passage: '听力篇章',
  lecture: '讲座',
}
const SECTION_ICON: Record<WrittenSectionKey, typeof BookOpen> = {
  cloze: FileText,
  matching: BookOpen,
  reading: Headphones,
  translation: FileText,
  writing: BookOpen,
}

function formatRecord(r: PracticeRecord) {
  return `${r.correctCount}/${r.totalCount}`
}

export function YearListView() {
  const { selectedCategory, goHome, selectExam, selectWrittenPractice, catalogTab, setCatalogTab } = useExamStore()
  const [sets, setSets] = useState<ListeningSetInfo[]>([])
  const [records, setRecords] = useState<PracticeRecord[]>([])
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState(1)

  useEffect(() => {
    listIntensiveSets().then(setSets)
    setRecords(getRecentRecords())
  }, [])

  const meta = selectedCategory ? categoryMeta[selectedCategory] : null
  const Icon = selectedCategory ? iconMap[selectedCategory] : BookOpen
  const examKey = selectedCategory === 'cet4' ? 'cet4' : selectedCategory === 'cet6' ? 'cet6' : null
  const isKaoyan = selectedCategory === 'kaoyan1' || selectedCategory === 'kaoyan2'

  const mySets = useMemo(
    () => (examKey ? sets.filter((s) => s.exam === examKey) : []),
    [sets, examKey],
  )

  const filtered = useMemo(() => {
    const q = search.trim()
    if (!q) return mySets
    return mySets.filter((s) => `${s.year}年${s.season === 'June' ? '6' : '12'}月`.includes(q) || `${s.year}-${s.season === 'June' ? '06' : '12'}`.includes(q))
  }, [mySets, search])

  const byYear = useMemo(() => {
    const map = new Map<number, ListeningSetInfo[]>()
    for (const s of filtered) {
      const arr = map.get(s.year) || []
      arr.push(s)
      map.set(s.year, arr)
    }
    return [...map.entries()].sort((a, b) => b[0] - a[0])
  }, [filtered])

  const stats = useMemo(() => {
    const totalSets = mySets.length
    const papers = mySets.reduce((n, s) => n + s.paperCount, 0)
    const questions = mySets.reduce((n, s) => n + s.questionCount, 0)
    const pdfs = examKey === 'cet6' ? realExamPdfs.length : 0
    return { totalSets, papers, questions, pdfs }
  }, [mySets, examKey])

  const modules = selectedCategory ? getWrittenModules(selectedCategory) : []
  const maxGroups = selectedCategory ? WRITTEN_PRACTICE_GROUPS[selectedCategory] : 1
  const lastWritten = records.find((r) => r.category === selectedCategory && r.practiceKind === 'written')

  // 本地记录：按套题 key 取最近一次成绩
  const lastByKey = useMemo(() => {
    const m = new Map<string, PracticeRecord>()
    for (const r of records) {
      if (r.category !== selectedCategory || (r.practiceKind || 'real') !== 'real') continue
      const k = `${r.category}-${r.year}-${r.season}-s${r.set}`
      if (!m.has(k)) m.set(k, r)
    }
    return m
  }, [records, selectedCategory])

  if (!selectedCategory || !meta) return null

  const tab: CatalogTab = catalogTab

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppNav
        onHome={goHome}
        backTo={{ label: '首页', onClick: goHome }}
        links={[
          { label: '逐句精听', onClick: () => useExamStore.getState().goIntensiveLibrary(examKey || undefined) },
          { label: '真题资料', onClick: () => useExamStore.getState().goToPdfLibrary() },
          { label: '排行榜', onClick: () => useExamStore.getState().goRank() },
        ]}
      />

      <main className="pt-[60px]">
        {/* 系列头部 */}
        <section className="wrap pb-6 pt-[calc(24px+4vh)]">
          <div className="eyebrow mb-3 flex items-center gap-2">
            <span>SERIES · {meta.shortTitle}</span>
            <span className="chip">{meta.difficulty}</span>
            {meta.listeningRange && <span className="chip">听力真题 {meta.listeningRange}</span>}
          </div>
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-border bg-surface text-foreground sm:h-14 sm:w-14">
              <Icon className="h-6 w-6" />
            </span>
            <h1 className="display text-[clamp(28px,3.6vw,48px)]">{meta.title}</h1>
          </div>
          <p className="mt-3 max-w-[46em] text-[15px] leading-[1.8] text-fg-2">{meta.description}</p>

          <div className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t border-border pt-5">
            {examKey ? (
              <>
                <BigStat value={stats.totalSets} label="套真题听力" />
                <BigStat value={stats.papers} label="篇真实音频" />
                <BigStat value={stats.questions.toLocaleString()} label="道听力题目" />
                <BigStat value={meta.listeningRange || '—'} label="年份范围" />
                {stats.pdfs > 0 && <BigStat value={stats.pdfs} label="份真题 PDF" />}
              </>
            ) : (
              <>
                <BigStat value={modules.length} label="个笔试专项模块" />
                <BigStat value={maxGroups} label="组轮换题库" />
                <BigStat value="—" label="暂无真题原卷" />
              </>
            )}
          </div>

          {meta.prerequisites.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-fg-3">
              <span>建议先修</span>
              {meta.prerequisites.map((p) => (
                <button key={p} type="button" onClick={() => { const s = useExamStore.getState(); s.selectCategory(p, s.catalogTab) }} className="chip transition-colors hover:text-foreground">
                  {categoryMeta[p].shortTitle}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 工具栏：标签 + 搜索 */}
        <div className="sticky top-[60px] z-10 border-y border-border bg-background">
          <div className="wrap flex items-center justify-between gap-4 max-[760px]:flex-wrap max-[760px]:py-2">
            <MarkerTabs<CatalogTab>
              value={tab}
              onChange={setCatalogTab}
              tabs={
                examKey
                  ? [
                      { id: 'listening' as const, label: '真题听力', count: stats.totalSets },
                      { id: 'written' as const, label: '笔试专项', count: modules.length },
                    ]
                  : [{ id: 'written' as const, label: '笔试专项', count: modules.length }]
              }
            />
            {tab === 'listening' && examKey && (
              <label className="flex h-10 w-[clamp(160px,18vw,240px)] items-center gap-2 rounded-[9px] border border-border bg-card px-3 text-fg-3 transition-[outline] focus-within:outline-[1.5px] focus-within:outline-foreground max-[760px]:w-full">
                <Search className="h-4 w-4 shrink-0" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜索年份，如 2026"
                  className="h-full w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-fg-3"
                  aria-label="按年份搜索套题"
                />
                <kbd className="hidden rounded border-border px-1 font-mono text-[10px] text-fg-3 sm:block">/</kbd>
              </label>
            )}
          </div>
        </div>

        {/* 真题听力：按年份分组的卡片网格 */}
        {tab === 'listening' && examKey && (
          <section className="wrap py-6">
            {byYear.length === 0 ? (
              <div className="py-20 text-center text-sm text-fg-3">没有匹配「{search}」的套题</div>
            ) : (
              byYear.map(([year, yearSets]) => (
                <div key={year} className="mb-8">
                  <div className="mb-3 flex items-center gap-3 px-0.5">
                    <span className="font-mono-tabular text-[15px] font-semibold tracking-[-0.02em]">{year}</span>
                    <span className="h-px flex-1 bg-border" />
                    <span className="font-mono-tabular text-[11px] text-fg-3">{yearSets.length} 套 · {yearSets.reduce((n, s) => n + s.questionCount, 0)} 题</span>
                  </div>
                  <div className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {yearSets.map((s, i) => {
                      const pdfs = examKey === 'cet6' ? findPdfsForExam(s.year, s.season, s.set) : {}
                      const hasPdf = !!(pdfs.questions || pdfs.analysis || pdfs.combined)
                      const last = lastByKey.get(s.key)
                      const missing = 25 - s.questionCount
                      return (
                        <SpotlightCard
                          key={s.key}
                          style={{ '--i': i } as CSSProperties}
                          onClick={() => selectExam(s.exam, s.year, s.season, s.set)}
                          stageClassName="!aspect-[2.6/1] items-end justify-between p-4 text-left"
                          caption={
                            <>
                              <div className="min-w-0">
                                <h3>{year} 年 {s.season === 'June' ? '6' : '12'} 月 · 第 {s.set} 套</h3>
                                <p>{s.categories.map((c) => CATEGORY_LABEL[c] || c).join(' · ')}</p>
                              </div>
                              <span className="start-hint inline-flex shrink-0 items-center gap-1 text-[12px] font-[570] text-fg-3 transition-colors">
                                开始 <ArrowRight className="h-3.5 w-3.5" />
                              </span>
                            </>
                          }
                        >
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono-tabular text-[34px] font-semibold leading-none tracking-[-0.05em]">
                                {String(s.season === 'June' ? 6 : 12).padStart(2, '0')}
                              </span>
                              <span className="font-mono text-[11px] text-fg-3">/ SET {s.set}</span>
                            </div>
                            <WaveBars seed={s.year + s.set} className="text-foreground" />
                          </div>
                          <div className="flex flex-col items-end gap-1.5">
                            <div className="flex flex-wrap justify-end gap-1">
                              <span className="chip chip-solid">真实音频</span>
                              <span className="chip">{s.questionCount} 题</span>
                              {hasPdf && <span className="chip">PDF</span>}
                            </div>
                            {last ? (
                              <span className="font-mono-tabular text-[11px] text-fg-2">上次 {formatRecord(last)}</span>
                            ) : (
                              <span className="font-mono-tabular text-[11px] text-fg-3">未练习</span>
                            )}
                            {!s.complete && (
                              <span className="text-[10px] text-warning">暂缺 {missing} 题</span>
                            )}
                          </div>
                        </SpotlightCard>
                      )
                    })}
                  </div>
                </div>
              ))
            )}
            <p className="mt-2 text-[12px] leading-[1.7] text-fg-3">
              · 每套听力均为该年该场次的真题原卷（真实音频 + 逐句原文 + 答案解析）。进入套题后的阅读/翻译/写作部分为专项题库，非本年真题。
            </p>
          </section>
        )}

        {/* 笔试专项 */}
        {tab === 'written' && (
          <section className="wrap py-6">
            <div className="ui-item mb-6 p-5 sm:p-6">
              <div className="eyebrow mb-2">WRITTEN PRACTICE · 笔试专项训练</div>
              <h2 className="display text-[22px] sm:text-[26px]">按题型分项突破</h2>
              <p className="mt-2 max-w-[52em] text-[14px] leading-[1.75] text-fg-2">
                每组训练包含下列全部模块，素材来自本站专项题库并按组轮换，<span className="text-foreground">不对应某一年真题原卷</span>
                {examKey ? '；真题原卷请使用上方「真题听力」与「真题资料」中的 PDF。' : '；考研英语真题原卷请以官方出版物为准。'}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {modules.map((m) => {
                  const MI = SECTION_ICON[m.key]
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => selectWrittenPractice(selectedCategory, group, m.key)}
                      className="group flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-line-2 hover:bg-accent"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-surface text-fg-2">
                        <MI className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] font-[630] leading-snug">{m.label}</span>
                        <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.08em] text-fg-3">{m.en}</span>
                        <span className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-fg-3">
                          <span className="chip">题库 {m.bankSize} 篇</span>
                          <span className="chip">每组 {m.perPaper} {m.key === 'reading' ? '篇' : '题'}</span>
                          {lastWritten && <span className="font-mono-tabular text-fg-3">上次 第 {lastWritten.variant} 组</span>}
                        </span>
                      </span>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-fg-3 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </button>
                  )
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
                <span className="text-[12px] text-fg-3">选择组号</span>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: maxGroups }, (_, i) => i + 1).map((g) => (
                    <button key={g} type="button" onClick={() => setGroup(g)} aria-pressed={g === group} className="pill h-8 min-h-8 px-3 text-[12px]">
                      第 {g} 组
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => selectWrittenPractice(selectedCategory, group)} className="pill pill-solid ml-auto h-9">
                  开始整组训练 <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}
