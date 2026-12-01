'use client'

import { useEffect, useMemo, useState } from 'react'
import { useExamStore } from '@/lib/store'
import { categoryMeta, getAllExamsForCategory, getTotalExamCount } from '@/lib/exam-data'
import type { ExamCategory } from '@/lib/types'
import {
  getRecentRecords,
  formatRecordDate,
  type PracticeRecord,
} from '@/lib/practice-records'
import { getStudySummary, subscribeStudyStats, type StudySummary } from '@/lib/study-tracker'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/theme-toggle'
import {
  BookOpen,
  GraduationCap,
  Trophy,
  Target,
  ArrowRight,
  Headphones,
  FileText,
  Clock,
  Calendar,
  Layers,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  ChevronRight,
  Github,
  RotateCcw,
  PenLine,
  FolderOpen,
  Activity,
} from 'lucide-react'

const iconMap: Record<ExamCategory, typeof BookOpen> = {
  cet4: BookOpen,
  cet6: GraduationCap,
  kaoyan1: Trophy,
  kaoyan2: Target,
}

// 首页栏目 tabs（参照 NanguaEnglish home-tabs）
type HomeTab = 'listening' | 'written' | 'intensive' | 'resources'

const homeTabs: Array<{ id: HomeTab; label: string; icon: typeof Headphones }> = [
  { id: 'listening', label: '听力训练', icon: Headphones },
  { id: 'written', label: '笔试训练', icon: PenLine },
  { id: 'intensive', label: '逐句精听', icon: Activity },
  { id: 'resources', label: '真题资料', icon: FolderOpen },
]

export function HomeView() {
  const selectCategory = useExamStore((s) => s.selectCategory)
  const goIntensiveLibrary = useExamStore((s) => s.goIntensiveLibrary)
  const goToPdfLibrary = useExamStore((s) => s.goToPdfLibrary)
  const goRank = useExamStore((s) => s.goRank)
  const openRecordReview = useExamStore((s) => s.openRecordReview)
  const categories = Object.values(categoryMeta)
  const totalExams = getTotalExamCount()

  const [tab, setTab] = useState<HomeTab>('listening')

  // 最近练习记录
  const [records, setRecords] = useState<PracticeRecord[]>([])
  const [recentCat, setRecentCat] = useState<'cet4' | 'cet6'>('cet6')

  // 学习统计（排行榜入口）
  const [stats, setStats] = useState<StudySummary | null>(null)

  useEffect(() => {
    setRecords(getRecentRecords())
    const unsub = subscribeStudyStats(() => setStats(getStudySummary()))
    setStats(getStudySummary())
    return unsub
  }, [])

  const recentForCat = useMemo(
    () => records.filter((r) => r.category === recentCat).slice(0, 3),
    [records, recentCat],
  )

  // 模拟"本周新增章节" - 取最新的几套
  const newThisWeek = [
    { cat: 'cet4' as ExamCategory, year: 2026, season: 'June' as const, set: 3, title: '2026年6月 第3套' },
    { cat: 'cet6' as ExamCategory, year: 2026, season: 'June' as const, set: 3, title: '2026年6月 第3套' },
    { cat: 'kaoyan1' as ExamCategory, year: 2026, season: 'December' as const, set: 1, title: '2026年 考研英语一' },
    { cat: 'kaoyan2' as ExamCategory, year: 2026, season: 'December' as const, set: 1, title: '2026年 考研英语二' },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-sm">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div className="leading-tight">
              <h1 className="text-base sm:text-lg font-bold tracking-tight">英语真题通</h1>
              <p className="text-[10px] sm:text-xs text-muted-foreground font-mono-tabular">ENGLISH · EXAM · LIBRARY</p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <a href="#series-library" className="hidden sm:block">
              <Button variant="ghost" size="sm">题库</Button>
            </a>
            <a
              href="https://github.com/43aquarius/EnglishExamLibrary"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex"
            >
              <Button variant="ghost" size="icon" className="h-9 w-9" title="GitHub 仓库">
                <Github className="w-4 h-4" />
              </Button>
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Section - 带封面图 */}
      <section className="relative border-b border-border/60 overflow-hidden">
        {/* 封面背景图 */}
        <div className="absolute inset-0">
          <img
            src="/cover.png"
            alt="英语真题通封面"
            className="w-full h-full object-cover opacity-30 dark:opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/60 via-background/80 to-teal-50/60 dark:from-emerald-950/40 dark:via-background/80 dark:to-teal-950/40" />
        </div>
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-emerald-300/20 dark:bg-emerald-800/10 rounded-full blur-3xl pointer-events-none" />

        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            {/* 左侧：标题+描述+按钮 */}
            <div className="max-w-2xl">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4 sm:mb-6 leading-tight">
                听见世界，
                <br />
                <span className="bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
                  也听见更好的自己
                </span>
              </h1>

                           <p className="text-base sm:text-lg text-muted-foreground leading-relaxed font-prose max-w-2xl mb-6 sm:mb-8">
                Better listening, a bigger you.
                四六级、考研英语近 22 年真题完整听力，句级时间戳同步、逐句精听听写、双语精学、真题 PDF 一站式备考。
              </p>

            <div className="flex flex-wrap items-center gap-3">
              <a href="#series-library">
                <Button size="lg" className="gap-1.5 h-11 sm:h-12 px-5 sm:px-6">
                  浏览题库 <ArrowRight className="w-4 h-4" />
                </Button>
              </a>
              <Button
                variant="outline"
                size="lg"
                onClick={() => goIntensiveLibrary()}
                className="gap-1.5 h-11 sm:h-12 px-5 sm:px-6"
              >
                <Activity className="w-4 h-4" /> 逐句精听
              </Button>
            </div>

            {/* 数据统计条 */}
            <div className="mt-10 sm:mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 max-w-2xl">
              {[
                { label: '真题总数', value: `${totalExams}+`, icon: FileText },
                { label: '真实听力', value: '272 段', icon: Headphones },
                { label: '题目数量', value: '6,000+', icon: Layers },
                { label: '时间跨度', value: '13 年真题', icon: Calendar },
              ].map((s) => {
                const Icon = s.icon
                return (
                  <div key={s.label} className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-muted/60 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <div className="text-lg sm:text-xl font-bold font-mono-tabular leading-none">{s.value}</div>
                      <div className="text-[11px] sm:text-xs text-muted-foreground mt-1">{s.label}</div>
                    </div>
                  </div>
                )
              })}
            </div>
            </div>

            {/* 右侧：封面图（仅桌面显示） */}
            <div className="hidden lg:block">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border/40">
                <img
                  src="/cover.png"
                  alt="英语真题通"
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/20 to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 首页栏目 Tabs（参照 NanguaEnglish home-tabs） */}
      <nav className="sticky top-14 sm:top-16 z-30 border-b border-border/60 bg-background/90 backdrop-blur-md" aria-label="首页栏目">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto scrollbar-none">
          {homeTabs.map((t) => {
            const Icon = t.icon
            const isActive = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id)
                  if (t.id === 'listening' || t.id === 'written') {
                    document.getElementById('series-library')?.scrollIntoView({ behavior: 'smooth' })
                  } else if (t.id === 'intensive') {
                    goIntensiveLibrary()
                  } else if (t.id === 'resources') {
                    goToPdfLibrary()
                  }
                }}
                className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
                role="tab"
                aria-selected={isActive}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            )
          })}
        </div>
      </nav>

      {/* 学习双排行榜入口 + 最近练习（参照 NanguaEnglish dashboard） */}
      <section className="py-8 sm:py-10 border-b border-border/60 bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-5">
          {/* 排行榜入口 */}
          <Card
            role="button"
            tabIndex={0}
            onClick={goRank}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && goRank()}
            className="p-5 cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 group"
          >
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span className="font-bold text-sm">学习双排行榜</span>
              <Badge variant="outline" className="ml-auto text-[9px] gap-1 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400">
                真实数据
              </Badge>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 rounded-xl bg-background/70">
                <div className="text-2xl font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
                  {stats ? stats.todayMinutes : 0}
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5">今日有效学习（分钟）</div>
              </div>
              <div className="text-center p-3 rounded-xl bg-background/70">
                <div className="text-2xl font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
                  {stats ? stats.qualifiedDays : 0}
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5">累计达标天数（≥5 分钟）</div>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground font-prose mt-3">
              听音频、精听、答题都算有效学习 · 每一分钟都算数
            </p>
          </Card>

          {/* 最近练习 */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
              <span className="font-bold text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" /> 最近练习
              </span>
              <div className="flex rounded-lg border overflow-hidden">
                {(['cet6', 'cet4'] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setRecentCat(c)}
                    className={`px-3 py-1 text-xs font-medium transition-colors ${
                      recentCat === c ? 'bg-emerald-600 text-white' : 'hover:bg-muted'
                    }`}
                  >
                    {c === 'cet4' ? '四级' : '六级'}
                  </button>
                ))}
              </div>
            </div>

            {recentForCat.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm text-muted-foreground font-medium mb-1">还没有{recentCat === 'cet4' ? '四级' : '六级'}练习记录</p>
                <p className="text-xs text-muted-foreground font-prose mb-3">完成并提交后，在这里查看结果。</p>
                <a href="#series-library">
                  <Button variant="outline" size="sm" className="gap-1">
                    去选一套 <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </a>
              </div>
            ) : (
              <div className="space-y-2">
                {recentForCat.map((r) => (
                  <div key={r.id} className="p-3 rounded-xl border bg-background/70">
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate">{r.title}</p>
                        <p className="text-[10px] text-muted-foreground font-mono-tabular mt-0.5">
                          {formatRecordDate(r.date)} · 用时 {Math.max(1, Math.round(r.durationSec / 60))} 分钟
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className={`text-xl font-bold font-mono-tabular ${
                          r.accuracy >= 60 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                        }`}>
                          {r.accuracy}%
                        </div>
                        <div className="text-[9px] text-muted-foreground">正确率 {r.correctCount}/{r.totalCount}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2.5">
                      <Badge variant="outline" className="text-[9px] gap-0.5 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-2.5 h-2.5" /> 已提交
                      </Badge>
                      <div className="flex-1" />
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs gap-1"
                        onClick={() => useExamStore.getState().selectExam(r.category, r.year, r.season, r.set)}
                      >
                        <RotateCcw className="w-3 h-3" /> 再练一次
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs gap-1"
                        onClick={() => openRecordReview(r)}
                      >
                        查看复盘 <ChevronRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </section>

      {/* New This Week - 横向滚动卡片 */}
      <section id="new-this-week" className="py-10 sm:py-14 border-b border-border/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-5 sm:mb-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-mono-tabular mb-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>NEW THIS WEEK · 本周新增</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">最新上架的章节</h2>
            </div>
            <a href="#series-library" className="hidden sm:flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              查看全部 <ChevronRight className="w-4 h-4" />
            </a>
          </div>

          <div className="flex gap-3 sm:gap-4 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            {newThisWeek.map((item, idx) => {
              const meta = categoryMeta[item.cat]
              const Icon = iconMap[item.cat]
              return (
                <Card
                  key={idx}
                  role="button"
                  tabIndex={0}
                  onClick={() => useExamStore.getState().selectExam(item.cat, item.year, item.season, item.set as 1 | 2 | 3)}
                  className="shrink-0 w-64 sm:w-72 cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 group"
                >
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${meta.bgGradient} flex items-center justify-center`}>
                        <Icon className="w-4.5 h-4.5 text-white" />
                      </div>
                      <Badge variant="outline" className="text-[10px] gap-1 font-mono-tabular">
                        <Calendar className="w-3 h-3" /> 2026
                      </Badge>
                    </div>
                    <div className="text-[11px] text-muted-foreground font-mono-tabular mb-0.5">{meta.shortTitle}</div>
                    <h3 className="font-semibold text-sm sm:text-base mb-2 leading-snug">{item.title}</h3>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-0.5">
                        <Clock className="w-3 h-3" /> {item.cat.startsWith('kaoyan') ? '180' : '130'}min
                      </span>
                      <span>·</span>
                      <span>{item.cat.startsWith('kaoyan') ? '6 部分' : '6 部分'}</span>
                    </div>
                    <div className="mt-3 flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400 group-hover:gap-2 transition-all">
                      开始练习 <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Series Library - 网格 */}
      <section id="series-library" className="flex-1 py-10 sm:py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6 sm:mb-8">
            <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-mono-tabular mb-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>SERIES LIBRARY · 系列题库</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">选择一个系列开始</h2>
            <p className="text-sm sm:text-base text-muted-foreground font-prose max-w-2xl">
              每个系列覆盖一个考试类别的全部真题，按年份与场次组织，配套听力、阅读、翻译、写作完整题型与解析。
            </p>
          </div>

          <div className="grid gap-5 sm:gap-6 sm:grid-cols-2 max-w-5xl mx-auto">
            {categories.map((cat) => {
              const Icon = iconMap[cat.id]
              const examCount = getAllExamsForCategory(cat.id).length
              return (
                <Card
                  key={cat.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => selectCategory(cat.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      selectCategory(cat.id)
                    }
                  }}
                  className="group relative overflow-hidden cursor-pointer transition-all hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 border-border/70"
                >
                  {/* 上部色带 */}
                  <div className={`h-1.5 bg-gradient-to-r ${cat.bgGradient}`} />

                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${cat.bgGradient} flex items-center justify-center shadow-sm`}>
                        <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                      </div>
                      <Badge variant="secondary" className="font-mono-tabular text-[10px] gap-1">
                        <TrendingUp className="w-3 h-3" />
                        {cat.difficulty}
                      </Badge>
                    </div>

                    <div className="mb-3">
                      <div className="text-[11px] font-mono-tabular text-muted-foreground tracking-wider mb-1">
                        {cat.shortTitle} · {cat.subtitle}
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold mb-1.5">{cat.title}</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground font-prose leading-relaxed line-clamp-2">
                        {cat.description}
                      </p>
                    </div>

                    {/* 进度条 + 章节数 */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-muted-foreground font-mono-tabular">{examCount} 章节</span>
                        <span className="text-muted-foreground font-mono-tabular">0% 完成</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full bg-gradient-to-r ${cat.bgGradient} transition-all`} style={{ width: '0%' }} />
                      </div>
                    </div>

                    {/* 标签 */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {cat.tags.slice(0, 4).map((t) => (
                        <Badge key={t} variant="outline" className="text-[10px] font-mono-tabular py-0.5">
                          {t}
                        </Badge>
                      ))}
                    </div>

                    {/* 底部信息 */}
                    <div className="flex items-center justify-between pt-3 border-t border-border/60">
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1 font-mono-tabular">
                          <Calendar className="w-3 h-3" />
                          {cat.startYear}-2026
                        </span>
                        {cat.prerequisites.length > 0 && (
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            建议先修
                          </span>
                        )}
                      </div>
                      <Button size="sm" variant="ghost" className={`gap-1 ${cat.accent} group-hover:gap-2 transition-all`}>
                        进入 <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          {/* 学习路径图 */}
          <div className="mt-12 sm:mt-16 max-w-5xl mx-auto">
            <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-mono-tabular mb-3">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>LEARNING PATH · 推荐学习路径</span>
            </div>
            <Card className="p-5 sm:p-6 bg-muted/30 border-dashed">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm">
                {(['cet4', 'cet6', 'kaoyan1'] as ExamCategory[]).map((catId, i, arr) => {
                  const m = categoryMeta[catId]
                  const Icon = iconMap[catId]
                  return (
                    <div key={catId} className="flex items-center gap-3 sm:gap-4">
                      <button
                        onClick={() => selectCategory(catId)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-background border hover:border-emerald-400 transition-colors"
                      >
                        <Icon className={`w-4 h-4 ${m.accent}`} />
                        <span className="font-medium">{m.shortTitle}</span>
                      </button>
                      {i < arr.length - 1 && (
                        <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
                      )}
                    </div>
                  )
                })}
                <div className="text-xs text-muted-foreground font-prose ml-auto hidden sm:block">
                  由易到难，循序渐进
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 mt-auto">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span className="font-mono-tabular">英语真题通 v2.0</span>
            </div>
            <p className="font-prose text-center sm:text-right">
              所有真题内容用于学习交流，结构化学习让备考更高效
            </p>
            <a
              href="https://github.com/43aquarius/EnglishExamLibrary"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <Github className="w-4 h-4" />
              <span className="font-mono-tabular">GitHub</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
