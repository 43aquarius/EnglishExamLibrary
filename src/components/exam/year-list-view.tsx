'use client'

import { useExamStore } from '@/lib/store'
import { categoryMeta, getYears, getSetsForYear, getAllExamsForCategory } from '@/lib/exam-data'
import type { ExamCategory } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/theme-toggle'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Trophy,
  Target,
  Calendar,
  Clock,
  FileText,
  ChevronRight,
  CheckCircle2,
  GitBranch,
  Layers,
  ListChecks,
  Sparkles,
} from 'lucide-react'

const iconMap: Record<ExamCategory, typeof BookOpen> = {
  cet4: BookOpen,
  cet6: GraduationCap,
  kaoyan1: Trophy,
  kaoyan2: Target,
}

export function YearListView() {
  const { selectedCategory, goHome, selectCategory, selectExam } = useExamStore()
  if (!selectedCategory) return null

  const meta = categoryMeta[selectedCategory]
  const Icon = iconMap[selectedCategory]
  const years = getYears(selectedCategory)
  const isKaoyan = selectedCategory.startsWith('kaoyan')
  const totalExams = getAllExamsForCategory(selectedCategory).length

  return (
    <div className="min-h-screen flex flex-col">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center gap-2 sm:gap-3">
          <Button variant="ghost" size="icon" onClick={goHome} className="shrink-0 h-9 w-9">
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </Button>
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br ${meta.bgGradient} flex items-center justify-center shrink-0`}>
              <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold truncate">{meta.title}</h1>
              <p className="text-[10px] sm:text-xs text-muted-foreground font-mono-tabular">
                {meta.shortTitle} · SERIES
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Series Page Header */}
      <section className="border-b border-border/60 bg-gradient-to-br from-muted/40 to-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="max-w-4xl">
            <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-mono-tabular mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>SERIES · {meta.shortTitle}</span>
              <Badge variant="outline" className="ml-2 text-[10px] font-mono-tabular">{meta.difficulty}</Badge>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-3">{meta.title}</h2>
            <p className="text-sm sm:text-base text-muted-foreground font-prose leading-relaxed max-w-2xl mb-5">
              {meta.description}
            </p>

            {/* 系列统计 */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm">
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <span className="font-mono-tabular font-semibold">{totalExams}</span>
                <span className="text-muted-foreground">章节</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="font-mono-tabular font-semibold">{meta.startYear}-2026</span>
                <span className="text-muted-foreground">年份</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="font-mono-tabular font-semibold">{isKaoyan ? '180' : '130'}</span>
                <span className="text-muted-foreground">分钟/套</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ListChecks className="w-4 h-4 text-muted-foreground" />
                <span className="font-mono-tabular font-semibold">6</span>
                <span className="text-muted-foreground">部分</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Prerequisite Map - 前置知识图 */}
      {meta.prerequisites.length > 0 && (
        <section className="border-b border-border/60 bg-muted/20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono-tabular">
                <GitBranch className="w-3.5 h-3.5" />
                PREREQUISITES
              </div>
              {meta.prerequisites.map((preId) => {
                const pre = categoryMeta[preId]
                const PreIcon = iconMap[preId]
                return (
                  <button
                    key={preId}
                    onClick={() => selectCategory(preId)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background border border-border hover:border-emerald-400 transition-colors text-sm"
                  >
                    <PreIcon className={`w-3.5 h-3.5 ${pre.accent}`} />
                    <span>{pre.shortTitle}</span>
                    <ChevronRight className="w-3 h-3 text-muted-foreground" />
                  </button>
                )
              })}
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 text-sm">
                <Icon className={`w-3.5 h-3.5 ${meta.accent}`} />
                <span className="font-semibold">{meta.shortTitle}</span>
                <Badge variant="outline" className="text-[10px] gap-0.5 ml-1">
                  <Sparkles className="w-2.5 h-2.5" /> 当前
                </Badge>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Chapter List - 章节列表 */}
      <section className="flex-1 py-6 sm:py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-2 mb-4 sm:mb-5">
              <ListChecks className="w-4 h-4 text-emerald-600" />
              <h3 className="text-base sm:text-lg font-bold">章节列表 · CHAPTERS</h3>
              <div className="ml-auto text-xs text-muted-foreground font-mono-tabular">
                共 {totalExams} 章 · 按年倒序
              </div>
            </div>

            <div className="space-y-5 sm:space-y-6">
              {years.map((year) => {
                const sets = getSetsForYear(year, selectedCategory)
                return (
                  <div key={year}>
                    <div className="flex items-center gap-3 mb-2.5 px-1">
                      <div className={`px-2.5 py-1 rounded-md bg-gradient-to-r ${meta.bgGradient} text-white text-xs sm:text-sm font-bold font-mono-tabular`}>
                        {year}
                      </div>
                      <div className="h-px flex-1 bg-border" />
                      <span className="text-xs text-muted-foreground font-mono-tabular">
                        {isKaoyan ? '1 套' : sets.length === 3 ? '6 套 (3×2)' : '2 套'}
                      </span>
                    </div>

                    <div className={`grid gap-2.5 sm:gap-3 ${isKaoyan ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                      {isKaoyan ? (
                        <ChapterCard
                          year={year}
                          season="December"
                          setNum={1}
                          title={`${year} 年研究生入学考试`}
                          meta={meta}
                          onSelect={() => selectExam(selectedCategory, year, 'December', 1)}
                        />
                      ) : (
                        <>
                          {(['June', 'December'] as const).map((season) =>
                            sets.map((setNum) => (
                              <ChapterCard
                                key={`${season}-${setNum}`}
                                year={year}
                                season={season}
                                setNum={setNum}
                                title={`${year}年 ${season === 'June' ? '6月' : '12月'} ${sets.length > 1 ? `· 第${setNum}套` : ''}`}
                                meta={meta}
                                onSelect={() => selectExam(selectedCategory, year, season, setNum)}
                              />
                            ))
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 mt-auto">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={goHome} className="gap-1">
            <ArrowLeft className="w-4 h-4" /> 返回系列库
          </Button>
          <span className="text-xs text-muted-foreground font-mono-tabular">
            {totalExams} 章节可练习
          </span>
        </div>
      </footer>
    </div>
  )
}

function ChapterCard({
  year,
  season,
  setNum,
  title,
  meta,
  onSelect,
}: {
  year: number
  season: 'June' | 'December'
  setNum: 1 | 2 | 3
  title: string
  meta: typeof categoryMap[ExamCategory]
  onSelect: () => void
}) {
  // 模拟完成状态 - 用年份+月份+套数生成确定性状态
  const isCompleted = (year === 2026 && season === 'June' && setNum === 1) ||
                      (year === 2025 && season === 'June' && setNum === 1)
  const isInProgress = year === 2026 && season === 'June' && setNum === 2

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      className="group p-3.5 sm:p-4 cursor-pointer transition-all hover:shadow-md hover:border-emerald-400 dark:hover:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* 章节序号 */}
          <div className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center shrink-0 ${
            isCompleted
              ? 'bg-emerald-100 dark:bg-emerald-950/40'
              : isInProgress
              ? 'bg-amber-100 dark:bg-amber-950/40'
              : 'bg-muted/60'
          }`}>
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <FileText className={`w-4 h-4 sm:w-5 sm:h-5 ${isInProgress ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'}`} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="font-semibold text-sm sm:text-base truncate">{title}</h4>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge variant="outline" className="text-[10px] gap-1 font-mono-tabular py-0">
                <Clock className="w-2.5 h-2.5" /> {meta.id.startsWith('kaoyan') ? '180min' : '130min'}
              </Badge>
              <Badge variant="outline" className="text-[10px] font-mono-tabular py-0">
                {season === 'June' ? '6月' : '12月'}
              </Badge>
              {isCompleted && (
                <Badge variant="outline" className="text-[10px] gap-0.5 py-0 text-emerald-700 dark:text-emerald-400 border-emerald-400/60">
                  <CheckCircle2 className="w-2.5 h-2.5" /> 已完成
                </Badge>
              )}
              {isInProgress && (
                <Badge variant="outline" className="text-[10px] py-0 text-amber-700 dark:text-amber-400 border-amber-400/60">
                  进行中
                </Badge>
              )}
            </div>
          </div>
        </div>

        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-1 transition-all shrink-0" />
      </div>
    </Card>
  )
}

// 类型辅助：用于 ChapterCard meta 的类型
const categoryMap = categoryMeta
