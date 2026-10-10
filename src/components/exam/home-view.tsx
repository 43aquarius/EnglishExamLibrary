'use client'

import { useExamStore } from '@/lib/store'
import type { ExamCategory } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { GraduationCap, BookOpen, Headphones, Clock, ArrowRight, Trophy, FileText, Smartphone } from 'lucide-react'

const categories: Array<{
  id: ExamCategory
  title: string
  subtitle: string
  description: string
  icon: typeof BookOpen
  accent: string
  gradient: string
  count: string
}> = [
  {
    id: 'cet4',
    title: '大学英语四级',
    subtitle: 'CET-4',
    description: '覆盖2005-2024年全部真题，含听力音频、原文、阅读、翻译、写作六大题型，模拟真实考试环境。',
    icon: BookOpen,
    accent: 'text-emerald-700',
    gradient: 'from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40',
    count: '40 套真题',
  },
  {
    id: 'cet6',
    title: '大学英语六级',
    subtitle: 'CET-6',
    description: '收录近20年六级真题，难度更高，词汇量更大，配套听力原文与详细解析，助你冲刺高分。',
    icon: GraduationCap,
    accent: 'text-amber-700',
    gradient: 'from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/40',
    count: '40 套真题',
  },
  {
    id: 'kaoyan',
    title: '考研英语（一）',
    subtitle: 'KA OYAN',
    description: '完整覆盖2005-2024考研英语真题，含完形填空、阅读理解A/B、翻译与写作，附完整解析。',
    icon: Trophy,
    accent: 'text-rose-700',
    gradient: 'from-rose-50 to-pink-50 dark:from-rose-950/40 dark:to-pink-950/40',
    count: '20 套真题',
  },
]

export function HomeView() {
  const selectCategory = useExamStore((s) => s.selectCategory)

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold leading-none">英语真题通</h1>
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">English Exam Practice</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-sm text-muted-foreground">
            <Badge variant="secondary" className="gap-1">
              <Headphones className="w-3 h-3" />
              真题听力
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <FileText className="w-3 h-3" />
              听力原文
            </Badge>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-emerald-950/30 dark:via-background dark:to-teal-950/30" />
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-200/40 dark:bg-emerald-900/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-teal-200/40 dark:bg-teal-900/20 rounded-full blur-3xl" />

        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
          <div className="max-w-3xl mx-auto text-center">
            <Badge variant="outline" className="mb-4 gap-1.5 py-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
              </span>
              近20年真题 · 持续更新
            </Badge>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4 sm:mb-6">
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                备战英语考试
              </span>
              <br className="sm:hidden" />
              <span className="sm:ml-2">从真题开始</span>
            </h2>

            <p className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
              收录大学英语四六级、考研英语近 20 年完整真题，配套原版听力音频与原文、详细解析与智能评分，让你随时随地进行真题模拟训练。
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Headphones className="w-4 h-4 text-emerald-600" />
                原版音频
              </div>
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-600" />
                听力原文
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" />
                真实计时
              </div>
              <div className="flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-600" />
                手机适配
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="flex-1 py-10 sm:py-14 lg:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-10">
            <h3 className="text-xl sm:text-2xl font-bold mb-2">选择考试类型</h3>
            <p className="text-sm sm:text-base text-muted-foreground">点击下方卡片，进入对应题库的年份选择</p>
          </div>

          <div className="grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {categories.map((cat) => {
              const Icon = cat.icon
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
                  className={`group relative overflow-hidden cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 bg-gradient-to-br ${cat.gradient} border-0`}
                >
                  <div className="p-6 sm:p-7">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white dark:bg-background/80 shadow-sm flex items-center justify-center ${cat.accent}`}>
                        <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                      </div>
                      <Badge variant="secondary" className="bg-white/70 dark:bg-background/70">
                        {cat.count}
                      </Badge>
                    </div>

                    <div className="mb-3">
                      <div className="text-[11px] sm:text-xs font-semibold text-muted-foreground tracking-wider mb-1">
                        {cat.subtitle}
                      </div>
                      <h4 className="text-lg sm:text-xl font-bold">{cat.title}</h4>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed mb-5 line-clamp-3">
                      {cat.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline" className="text-[10px] sm:text-xs bg-white/60 dark:bg-background/60">听力</Badge>
                        <Badge variant="outline" className="text-[10px] sm:text-xs bg-white/60 dark:bg-background/60">阅读</Badge>
                        <Badge variant="outline" className="text-[10px] sm:text-xs bg-white/60 dark:bg-background/60">写作</Badge>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className={`group-hover:translate-x-1 transition-transform ${cat.accent}`}
                      >
                        进入 <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          <div className="mt-12 sm:mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto">
            {[
              { label: '真题总数', value: '100+', icon: FileText },
              { label: '听力音频', value: '300+', icon: Headphones },
              { label: '题目数量', value: '5000+', icon: BookOpen },
              { label: '时间跨度', value: '20 年', icon: Clock },
            ].map((s) => {
              const Icon = s.icon
              return (
                <div key={s.label} className="text-center p-3 sm:p-4 rounded-xl bg-muted/40">
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-2 text-emerald-600" />
                  <div className="text-xl sm:text-2xl font-bold">{s.value}</div>
                  <div className="text-[11px] sm:text-xs text-muted-foreground mt-1">{s.label}</div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <footer className="border-t mt-auto">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 text-center text-xs sm:text-sm text-muted-foreground">
          <p>英语真题通 · 四六级 / 考研英语真题练习平台</p>
          <p className="mt-1">所有真题内容用于学习交流，请于下载后 24 小时内删除</p>
        </div>
      </footer>
    </div>
  )
}
