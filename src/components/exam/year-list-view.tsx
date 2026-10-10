'use client'

import { useExamStore } from '@/lib/store'
import type { ExamCategory } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, BookOpen, GraduationCap, Trophy, Calendar, Clock, FileText, ChevronRight } from 'lucide-react'

const catInfo: Record<ExamCategory, {
  title: string
  subtitle: string
  icon: typeof BookOpen
  color: string
  bgColor: string
}> = {
  cet4: {
    title: '大学英语四级',
    subtitle: 'CET-4',
    icon: BookOpen,
    color: 'text-emerald-700',
    bgColor: 'from-emerald-500 to-teal-600',
  },
  cet6: {
    title: '大学英语六级',
    subtitle: 'CET-6',
    icon: GraduationCap,
    color: 'text-amber-700',
    bgColor: 'from-amber-500 to-orange-600',
  },
  kaoyan: {
    title: '考研英语（一）',
    subtitle: 'KAOYAN',
    icon: Trophy,
    color: 'text-rose-700',
    bgColor: 'from-rose-500 to-pink-600',
  },
}

function getYears(): number[] {
  const years: number[] = []
  for (let y = 2024; y >= 2005; y--) years.push(y)
  return years
}

export function YearListView() {
  const { selectedCategory, goHome, selectExam } = useExamStore()
  if (!selectedCategory) return null

  const info = catInfo[selectedCategory]
  const Icon = info.icon
  const years = getYears()
  const isKaoyan = selectedCategory === 'kaoyan'

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={goHome} className="shrink-0">
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </Button>
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br ${info.bgColor} flex items-center justify-center shrink-0`}>
              <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold truncate">{info.title}</h1>
              <p className="text-[10px] sm:text-xs text-muted-foreground">选择年份 · 近 20 年真题</p>
            </div>
          </div>
        </div>
      </header>

      <section className="border-b bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">真题年份列表</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">
            {info.title} 真题
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            收录 2005 - 2024 年{isKaoyan ? '共 20' : '共 40'} 套真题，{isKaoyan ? '每年一套（1月考试）' : '每年两套（6月、12月）'}，含听力音频与原文
          </p>
        </div>
      </section>

      <section className="flex-1 py-6 sm:py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="space-y-5 sm:space-y-6">
              {years.map((year) => (
                <div key={year}>
                  <div className="flex items-center gap-3 mb-3 px-1">
                    <div className={`px-3 py-1 rounded-full bg-gradient-to-r ${info.bgColor} text-white text-sm font-bold`}>
                      {year}
                    </div>
                    <div className="h-px flex-1 bg-border" />
                    <span className="text-xs text-muted-foreground">{isKaoyan ? '1 套真题' : '2 套真题'}</span>
                  </div>

                  <div className={`grid gap-3 sm:gap-4 ${isKaoyan ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                    {isKaoyan ? (
                      <YearCard
                        year={year}
                        season="December"
                        title={`${year}年 考研英语（一）`}
                        onSelect={() => selectExam(selectedCategory, year, 'December')}
                        color={info.bgColor}
                      />
                    ) : (
                      <>
                        <YearCard
                          year={year}
                          season="June"
                          title={`${year}年 6月 真题`}
                          onSelect={() => selectExam(selectedCategory, year, 'June')}
                          color={info.bgColor}
                        />
                        <YearCard
                          year={year}
                          season="December"
                          title={`${year}年 12月 真题`}
                          onSelect={() => selectExam(selectedCategory, year, 'December')}
                          color={info.bgColor}
                        />
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t mt-auto">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-xs sm:text-sm text-muted-foreground">
          <Button variant="ghost" size="sm" onClick={goHome} className="mb-2">
            <ArrowLeft className="w-4 h-4 mr-1" /> 返回首页
          </Button>
          <p>选择任意一套真题开始模拟训练</p>
        </div>
      </footer>
    </div>
  )
}

function YearCard({
  year,
  season,
  title,
  onSelect,
  color,
}: {
  year: number
  season: 'June' | 'December'
  title: string
  onSelect: () => void
  color: string
}) {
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
      className="group p-4 sm:p-5 cursor-pointer transition-all hover:shadow-md hover:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shrink-0`}>
            <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-sm sm:text-base truncate">{title}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-[10px] sm:text-xs gap-1">
                <Clock className="w-3 h-3" />
                130 分钟
              </Badge>
              <Badge variant="outline" className="text-[10px] sm:text-xs">
                {season === 'June' ? '6月' : '12月'}
              </Badge>
            </div>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-emerald-600 group-hover:translate-x-1 transition-all shrink-0" />
      </div>
    </Card>
  )
}
