'use client'

// ============================================================
// 首页（参照 ui-moments 图鉴首页：眉标 + 大标题 + 统计行 + 滑动标签 + 卡片网格）
// - 所有数字与「最新上架」都来自真实目录（index.json）与本地记录，不再写死年份/套号
// - 「笔试训练」入口进入题库页的笔试专项标签
// ============================================================

import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useExamStore } from '@/lib/store'
import { categoryMeta } from '@/lib/exam-data'
import { listIntensiveSets, getListeningCatalogStats, type ListeningCatalogStats, type ListeningSetInfo } from '@/lib/nangua-integration'
import { realExamPdfs } from '@/lib/real-exam-pdfs'
import { getRecentRecords, formatRecordDate, type PracticeRecord } from '@/lib/practice-records'
import { getStudySummary, subscribeStudyStats, type StudySummary } from '@/lib/study-tracker'
import type { ExamCategory } from '@/lib/types'
import { AppNav, MarkerTabs, SpotlightCard, WaveBars, SiteFooter, BigStat } from '@/components/ui/moments'
import { BookOpen, GraduationCap, Trophy, Target, ArrowRight, Headphones, Activity, FolderOpen, Trophy as TrophyIcon, RotateCcw, ChevronRight, PenLine } from 'lucide-react'

const iconMap: Record<ExamCategory, typeof BookOpen> = { cet4: BookOpen, cet6: GraduationCap, kaoyan1: Trophy, kaoyan2: Target }
type HomeTab = 'listening' | 'written'

export function HomeView() {
  const selectCategory = useExamStore((s) => s.selectCategory)
  const selectExam = useExamStore((s) => s.selectExam)
  const selectWrittenPractice = useExamStore((s) => s.selectWrittenPractice)
  const goIntensiveLibrary = useExamStore((s) => s.goIntensiveLibrary)
  const goToPdfLibrary = useExamStore((s) => s.goToPdfLibrary)
  const goRank = useExamStore((s) => s.goRank)
  const openRecordReview = useExamStore((s) => s.openRecordReview)

  const categories = Object.values(categoryMeta)
  const [tab, setTab] = useState<HomeTab>('listening')
  const [records, setRecords] = useState<PracticeRecord[]>([])
  const [recentCat, setRecentCat] = useState<'cet4' | 'cet6'>('cet6')
  const [stats, setStats] = useState<StudySummary | null>(null)
  const [catalog, setCatalog] = useState<ListeningCatalogStats | null>(null)
  const [latest, setLatest] = useState<ListeningSetInfo[]>([])

  useEffect(() => {
    setRecords(getRecentRecords())
    const unsub = subscribeStudyStats(() => setStats(getStudySummary()))
    setStats(getStudySummary())
    getListeningCatalogStats().then(setCatalog)
    // 最新上架：四级 / 六级各自最新的两套
    listIntensiveSets().then((sets) => {
      const pick = (exam: 'cet4' | 'cet6') => sets.filter((s) => s.exam === exam).slice(0, 2)
      setLatest([...pick('cet6'), ...pick('cet4')])
    })
    return unsub
  }, [])

  const recentForCat = useMemo(
    () => records.filter((r) => r.category === recentCat).slice(0, 3),
    [records, recentCat],
  )

  const replay = (r: PracticeRecord) => {
    if ((r.practiceKind || 'real') === 'written') selectWrittenPractice(r.category, r.variant || 1)
    else selectExam(r.category, r.year, r.season, r.set)
  }

  const shownCategories = tab === 'written' ? categories : categories.filter((c) => c.id === 'cet4' || c.id === 'cet6')

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppNav
        onHome={() => useExamStore.getState().goHome()}
        links={[
          { label: '题库', href: '#series-library' },
          { label: '逐句精听', onClick: () => goIntensiveLibrary() },
          { label: '真题资料', onClick: () => goToPdfLibrary() },
          { label: '排行榜', onClick: () => goRank() },
        ]}
      />

      <main className="pt-[60px]">
        {/* Hero */}
        <section className="wrap pb-8 pt-[calc(24px+4vh)]">
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="eyebrow mb-3">ENGLISH · EXAM · LIBRARY</div>
              <h1 className="display text-[clamp(30px,3.2vw,46px)]">
                听见世界，
                <br />
                也听见更好的自己
              </h1>
              <p className="mt-4 max-w-[46em] text-[clamp(14px,1.05vw,16px)] leading-[1.8] text-fg-2">
                Better listening, a bigger you. 四六级 2016–2026 真题听力原卷：真实音频、精确到小数秒的逐句时间戳、逐句精听听写；配套真题 PDF 在线阅读与笔试专项训练。
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <a href="#series-library" className="pill pill-solid h-10 px-5 text-[13px]">
                  浏览题库 <ArrowRight className="h-4 w-4" />
                </a>
                <button type="button" onClick={() => goIntensiveLibrary()} className="pill h-10 px-5 text-[13px]">
                  <Activity className="h-4 w-4" /> 逐句精听
                </button>
                <button type="button" onClick={() => goToPdfLibrary()} className="pill h-10 px-5 text-[13px]">
                  <FolderOpen className="h-4 w-4" /> 真题 PDF
                </button>
              </div>

              {catalog && (
                <div className="mt-10 flex flex-wrap gap-x-10 gap-y-5 border-t border-border pt-5">
                  <BigStat value={catalog.totalSets} label="套真题听力" />
                  <BigStat value={catalog.totalPapers} label="段真实音频" />
                  <BigStat value={catalog.totalQuestions.toLocaleString()} label="道听力题目" />
                  <BigStat value={catalog.yearRange} label="真题年份" />
                  <BigStat value={realExamPdfs.length} label="份六级真题 PDF" />
                </div>
              )}
            </div>

            {/* 右侧：当前最新套题的「舞台」预览 */}
            <div className="hidden lg:block">
              <SpotlightCard
                clickable
                onClick={() => latest[0] && selectExam(latest[0].exam, latest[0].year, latest[0].season, latest[0].set)}
                stageClassName="!aspect-[1.25/1] p-6"
                caption={
                  latest[0] ? (
                    <>
                      <div className="min-w-0">
                        <h3>{latest[0].exam === 'cet6' ? 'CET-6' : 'CET-4'} · {latest[0].year} 年 {latest[0].season === 'June' ? '6' : '12'} 月 · 第 {latest[0].set} 套</h3>
                        <p>最新上架 · {latest[0].questionCount} 题 · 逐句原文 · 真实音频</p>
                      </div>
                      <span className="start-hint inline-flex items-center gap-1 text-[12px] font-[570] text-fg-3">
                        开始 <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </>
                  ) : (
                    <div className="min-w-0"><h3>正在加载最新套题</h3></div>
                  )
                }
              >
                <div className="w-full text-left">
                  <div className="eyebrow mb-3">LATEST · {latest[0]?.year || '2026'}</div>
                  <div className="font-mono-tabular text-[clamp(40px,4.5vw,64px)] font-semibold leading-none tracking-[-0.06em]">
                    {latest[0] ? `${String(latest[0].season === 'June' ? 6 : 12).padStart(2, '0')}.${latest[0].set}` : '—'}
                  </div>
                  <WaveBars seed={(latest[0]?.year || 2026) + (latest[0]?.set || 1)} bars={36} className="mt-6 text-foreground" />
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    <span className="chip chip-solid">真实音频</span>
                    <span className="chip">逐句时间戳</span>
                    <span className="chip">答案解析</span>
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* 工具栏 */}
        <div className="sticky top-[60px] z-10 border-y border-border bg-background">
          <div className="wrap flex items-center justify-between gap-3">
            <MarkerTabs<HomeTab>
              value={tab}
              onChange={setTab}
              tabs={[
                { id: 'listening', label: '听力训练', count: catalog?.totalSets },
                { id: 'written', label: '笔试训练' },
              ]}
            />
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => goRank()} className="pill h-9">
                <TrophyIcon className="h-4 w-4" /> 学习双排行榜
              </button>
            </div>
          </div>
        </div>

        {/* 排行榜入口 + 最近练习 */}
        <section className="wrap grid gap-4 py-6 lg:grid-cols-2">
          <button
            type="button"
            onClick={goRank}
            className="ui-item p-5 text-left"
          >
            <div className="flex items-center gap-2">
              <TrophyIcon className="h-4 w-4" />
              <span className="text-[14px] font-[630]">学习双排行榜</span>
              <span className="chip chip-solid ml-auto">真实数据</span>
              <ChevronRight className="h-4 w-4 text-fg-3" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border bg-surface p-4">
                <div className="font-mono-tabular text-[26px] font-semibold leading-none">{stats ? stats.todayMinutes : 0}</div>
                <div className="mt-1 text-[11px] text-fg-3">今日有效学习（分钟）</div>
              </div>
              <div className="rounded-2xl border border-border bg-surface p-4">
                <div className="font-mono-tabular text-[26px] font-semibold leading-none">{stats ? stats.qualifiedDays : 0}</div>
                <div className="mt-1 text-[11px] text-fg-3">累计达标天数（≥5 分钟）</div>
              </div>
            </div>
            <p className="mt-3 text-[12px] text-fg-3">听音频、精听、答题都算有效学习 · 每一分钟都算数</p>
          </button>

          <div className="ui-item p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[14px] font-[630]">
                <Activity className="h-4 w-4" /> 最近练习
              </span>
              <div className="flex gap-1">
                {(['cet6', 'cet4'] as const).map((c) => (
                  <button key={c} type="button" onClick={() => setRecentCat(c)} aria-pressed={recentCat === c} className="pill h-8 min-h-8 px-3 text-[12px]">
                    {c === 'cet4' ? '四级' : '六级'}
                  </button>
                ))}
              </div>
            </div>
            {recentForCat.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-fg-2">还没有{recentCat === 'cet4' ? '四级' : '六级'}练习记录</p>
                <p className="mt-1 text-[12px] text-fg-3">完成并提交后，在这里查看结果。</p>
                <a href="#series-library" className="pill mt-4 inline-flex h-8 min-h-8 text-[12px]">去选一套 <ArrowRight className="h-3.5 w-3.5" /></a>
              </div>
            ) : (
              <div className="mt-3 grid gap-2">
                {recentForCat.map((r) => (
                  <div key={r.id} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-[600]">{r.title}</p>
                      <p className="mt-0.5 font-mono-tabular text-[10px] text-fg-3">
                        {formatRecordDate(r.date)} · 用时 {Math.max(1, Math.round(r.durationSec / 60))} 分钟 · {r.practiceKind === 'written' ? '笔试专项' : '真题听力'}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className={`font-mono-tabular text-[20px] font-semibold leading-none ${r.accuracy >= 60 ? 'text-success' : 'text-warning'}`}>{r.accuracy}%</div>
                      <div className="mt-0.5 text-[10px] text-fg-3">正确率 {r.correctCount}/{r.totalCount}</div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button type="button" onClick={() => replay(r)} className="pill h-8 min-h-8 gap-1 px-2.5 text-[11px]" title="再练一次">
                        <RotateCcw className="h-3 w-3" />
                      </button>
                      <button type="button" onClick={() => openRecordReview(r)} className="pill h-8 min-h-8 gap-1 px-2.5 text-[11px]" title="查看复盘">
                        复盘 <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 最新上架 */}
        <section id="new-this-week" className="wrap border-t border-border py-8">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <div className="eyebrow mb-1.5">LATEST SETS · 最新上架</div>
              <h2 className="display text-[22px] sm:text-[26px]">最新收录的真题听力</h2>
            </div>
            <a href="#series-library" className="hidden items-center gap-1 text-[13px] text-fg-3 hover:text-foreground sm:inline-flex">
              查看全部 <ChevronRight className="h-4 w-4" />
            </a>
          </div>
          <div className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {latest.map((s, i) => (
              <SpotlightCard
                key={s.key}
                style={{ '--i': i } as CSSProperties}
                onClick={() => selectExam(s.exam, s.year, s.season, s.set)}
                stageClassName="!aspect-[1.7/1] p-4"
                caption={
                  <>
                    <div className="min-w-0">
                      <h3>{s.exam === 'cet6' ? '六级' : '四级'} {s.year} 年 {s.season === 'June' ? '6' : '12'} 月 · 第 {s.set} 套</h3>
                      <p>{s.categories.map((c) => ({ news: '新闻', conversation: '长对话', passage: '篇章', lecture: '讲座' }[c] || c)).join(' · ')} · {s.questionCount} 题</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-fg-3" />
                  </>
                }
              >
                <div className="w-full">
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono-tabular text-[30px] font-semibold leading-none tracking-[-0.05em]">{s.year}</span>
                    <span className="font-mono text-[10px] tracking-[0.1em] text-fg-3">SET {s.set}</span>
                  </div>
                  <WaveBars seed={s.year + s.set * 3} bars={22} className="mt-4 text-foreground" />
                </div>
              </SpotlightCard>
            ))}
          </div>
        </section>

        {/* 系列题库 */}
        <section id="series-library" className="wrap border-t border-border py-8">
          <div className="mb-6">
            <div className="eyebrow mb-1.5">SERIES LIBRARY · 系列题库</div>
            <h2 className="display text-[clamp(24px,3vw,36px)]">选择一个系列开始</h2>
            <p className="mt-2 max-w-[52em] text-[14px] leading-[1.75] text-fg-2">
              {tab === 'listening'
                ? '四六级系列收录 2016–2026 年每场真题的听力原卷，按年份与套号组织，配套真实音频、逐句原文与答案解析。'
                : '笔试训练按题型组织为专项模块，素材来自专项题库按组轮换，不对应某一年真题原卷。'}
            </p>
          </div>

          <div className="stagger grid gap-4 sm:grid-cols-2">
            {shownCategories.map((cat, i) => {
              const Icon = iconMap[cat.id]
              const hasReal = cat.id === 'cet4' || cat.id === 'cet6'
              const sets = cat.id === 'cet4' ? catalog?.cet4Sets : cat.id === 'cet6' ? catalog?.cet6Sets : undefined
              return (
                <SpotlightCard
                  key={cat.id}
                  style={{ '--i': i } as CSSProperties}
                  onClick={() => selectCategory(cat.id, tab === 'written' || !hasReal ? 'written' : 'listening')}
                  stageClassName="!aspect-[3.1/1] items-center justify-between p-5"
                  caption={
                    <>
                      <div className="min-w-0">
                        <h3>{cat.title}</h3>
                        <p>{cat.description}</p>
                      </div>
                      <span className="start-hint inline-flex items-center gap-1 text-[12px] font-[570] text-fg-3">
                        进入 <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </>
                  }
                >
                  <div className="flex items-center gap-4">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl border border-border bg-card">
                      <Icon className="h-6 w-6" />
                    </span>
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-fg-3">{cat.shortTitle} · {cat.difficulty}</div>
                      <div className="mt-1 text-[15px] font-[620] tracking-[-0.02em]">{cat.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    {hasReal ? (
                      <>
                        <span className="chip chip-solid">听力真题 {sets ?? '—'} 套</span>
                        <span className="chip">逐句原文</span>
                        {cat.id === 'cet6' && <span className="chip">PDF {realExamPdfs.length} 份</span>}
                      </>
                    ) : (
                      <>
                        <span className="chip chip-solid">笔试专项</span>
                        <span className="chip">非真题原卷</span>
                      </>
                    )}
                    {tab === 'written' && <span className="chip">笔试训练入口</span>}
                  </div>
                </SpotlightCard>
              )
            })}
          </div>

          {/* 学习路径 */}
          <div className="mt-8">
            <div className="eyebrow mb-3">LEARNING PATH · 推荐学习路径</div>
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-border p-4 text-[13px]">
              {(['cet4', 'cet6', 'kaoyan1'] as ExamCategory[]).map((catId, i, arr) => {
                const m = categoryMeta[catId]
                const Icon = iconMap[catId]
                return (
                  <div key={catId} className="flex items-center gap-3">
                    <button type="button" onClick={() => selectCategory(catId, catId === 'kaoyan1' ? 'written' : 'listening')} className="pill h-9">
                      <Icon className="h-3.5 w-3.5" /> {m.shortTitle}
                    </button>
                    {i < arr.length - 1 && <ArrowRight className="h-4 w-4 shrink-0 text-fg-3" />}
                  </div>
                )
              })}
              <span className="ml-auto hidden text-[12px] text-fg-3 sm:block">由易到难，循序渐进</span>
            </div>
          </div>

          {/* 笔试训练入口卡片（仅在笔试标签下显示） */}
          {tab === 'written' && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {(['cet4', 'cet6', 'kaoyan1', 'kaoyan2'] as ExamCategory[]).map((catId) => {
                const m = categoryMeta[catId]
                return (
                  <button key={catId} type="button" onClick={() => selectCategory(catId, 'written')} className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-line-2 hover:bg-accent">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-surface text-fg-2"><PenLine className="h-4 w-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-[630]">{m.shortTitle} 笔试专项</span>
                      <span className="mt-0.5 block text-[11px] text-fg-3">{m.tags.slice(0, 5).join(' · ')}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-fg-3 transition-transform group-hover:translate-x-0.5" />
                  </button>
                )
              })}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
