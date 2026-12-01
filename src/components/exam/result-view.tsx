'use client'

import { useState, useEffect } from 'react'
import { useExamStore, calculateScore } from '@/lib/store'
import { QuestionCard } from './question-card'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/theme-toggle'
import {
  Trophy,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Headphones,
  BookOpen,
  Type,
  ListChecks,
  Languages,
  PenLine,
  Award,
  Target,
  TrendingUp,
  RotateCcw,
  Home,
  Sparkles,
  PartyPopper,
  Grid3x3,
  Circle,
} from 'lucide-react'

export function ResultView() {
  const { currentExam, answers, writingAnswer, translationAnswer, exitExam, goHome } = useExamStore()
  const [celebrated, setCelebrated] = useState(false)

  // 触发庆祝动画
  useEffect(() => {
    const t = setTimeout(() => setCelebrated(true), 100)
    return () => clearTimeout(t)
  }, [])

  if (!currentExam) return null

  const score = calculateScore(currentExam, answers)
  const writingWords = writingAnswer.split(/\s+/).filter(Boolean).length
  const translationWords = translationAnswer.split(/\s+/).filter(Boolean).length
  const passScore = currentExam.category.startsWith('kaoyan') ? 50 : 425
  const isPassed = score.totalScore >= passScore
  const accuracy = score.totalCount > 0 ? (score.correctCount / score.totalCount) * 100 : 0

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={goHome} className="gap-1">
            <ArrowLeft className="w-4 h-4" /> 首页
          </Button>
          <h1 className="text-sm sm:text-base font-semibold truncate flex-1 text-center font-mono-tabular">
            {currentExam.title} · REPORT
          </h1>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="w-9" />
          </div>
        </div>
      </header>

      <div className="flex-1 py-6 sm:py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* 庆祝横幅 - 顶部 */}
            {celebrated && (
              <div className="text-center animate-fade-up">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs font-mono-tabular mb-3">
                  <PartyPopper className="w-3.5 h-3.5" />
                  CHAPTER COMPLETED · 章节完成
                </div>
              </div>
            )}

            {/* 总分卡片 - 带庆祝动画 */}
            <Card className={`relative overflow-hidden ${isPassed ? 'border-emerald-300 dark:border-emerald-800' : 'border-amber-300 dark:border-amber-800'}`}>
              <div className={`absolute inset-0 bg-gradient-to-br ${isPassed ? 'from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40' : 'from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/40'} opacity-60`} />

              {/* 装饰光晕 */}
              {isPassed && celebrated && (
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-300/30 dark:bg-emerald-700/20 rounded-full blur-3xl animate-glow pointer-events-none" />
              )}

              <div className="relative p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                  {/* 奖杯图标 - 庆祝动画 */}
                  <div className="flex items-center gap-4">
                    <div className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center ${isPassed ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : 'bg-gradient-to-br from-amber-500 to-orange-600'} ${celebrated ? 'animate-celebrate' : ''} ${isPassed && celebrated ? 'animate-glow' : ''}`}>
                      <Trophy className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                      {/* 金色光点装饰 */}
                      {celebrated && isPassed && (
                        <>
                          <Sparkles className="absolute -top-2 -right-2 w-5 h-5 text-amber-400 animate-pulse" />
                          <Sparkles className="absolute -bottom-1 -left-2 w-4 h-4 text-emerald-300 animate-pulse" style={{ animationDelay: '0.5s' }} />
                        </>
                      )}
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm text-muted-foreground font-mono-tabular font-medium">
                        OBJECTIVE SCORE · 客观题得分
                      </div>
                      <div className="text-3xl sm:text-4xl font-bold font-mono-tabular tabular-nums">
                        {Math.round(score.totalScore)}
                        <span className="text-base sm:text-lg text-muted-foreground font-normal ml-1">
                          / {currentExam.totalScore}
                        </span>
                      </div>
                      <Badge variant={isPassed ? 'default' : 'secondary'} className={`mt-1.5 gap-1 ${isPassed ? 'bg-emerald-600' : 'bg-amber-600'} text-white`}>
                        {isPassed ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {isPassed ? '已过线' : '未过线'} · 及格线 {passScore}
                      </Badge>
                    </div>
                  </div>

                  {/* 统计数据 */}
                  <div className="flex-1 grid grid-cols-3 gap-2 sm:gap-3">
                    <div className="text-center p-3 rounded-xl bg-background/70 backdrop-blur">
                      <CheckCircle2 className="w-5 h-5 mx-auto mb-1 text-emerald-600 dark:text-emerald-400" />
                      <div className="text-xl sm:text-2xl font-bold font-mono-tabular tabular-nums">{score.correctCount}</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">答对</div>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-background/70 backdrop-blur">
                      <XCircle className="w-5 h-5 mx-auto mb-1 text-red-500" />
                      <div className="text-xl sm:text-2xl font-bold font-mono-tabular tabular-nums">{score.totalCount - score.correctCount}</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">答错</div>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-background/70 backdrop-blur">
                      <Target className="w-5 h-5 mx-auto mb-1 text-blue-500" />
                      <div className="text-xl sm:text-2xl font-bold font-mono-tabular tabular-nums">{accuracy.toFixed(0)}%</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">正确率</div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* 复盘答题网格（参照 NanguaEnglish result-review：5 列题号网格，点击跳转到对应解析） */}
            <Card className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 flex-wrap mb-3.5">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Grid3x3 className="w-5 h-5 text-emerald-600" />
                  答题卡复盘
                  <span className="text-xs text-muted-foreground font-mono-tabular ml-1">REVIEW GRID</span>
                </h3>
                <span className="text-xs text-muted-foreground">点击题号跳转到对应解析</span>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-10 gap-2">
                {[
                  ...currentExam.listening.flatMap((p) => p.questions),
                  ...currentExam.reading.flatMap((p) => p.questions),
                  ...(currentExam.bankedCloze?.questions || []),
                  ...(currentExam.matching?.questions || []),
                ].map((q) => {
                  const ua = answers[q.id]
                  const state = ua?.isCorrect
                    ? 'correct'
                    : ua?.userAnswer !== undefined && !ua.isCorrect
                      ? 'wrong'
                      : 'unanswered'
                  return (
                    <button
                      key={q.id}
                      onClick={() => {
                        const el = document.getElementById(`review-q-${q.id}`)
                        if (el) {
                          el.scrollIntoView({ behavior: 'smooth', block: 'center' })
                          el.classList.add('ring-2', 'ring-emerald-500', 'ring-offset-2')
                          setTimeout(() => {
                            el.classList.remove('ring-2', 'ring-emerald-500', 'ring-offset-2')
                          }, 1800)
                        }
                      }}
                      className={`min-h-11 rounded-lg border text-sm font-bold font-mono-tabular transition-all hover:scale-105 hover:shadow-md ${
                        state === 'correct'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
                          : state === 'wrong'
                            ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-700 dark:text-red-400'
                            : 'bg-muted/50 border-border text-muted-foreground'
                      }`}
                      title={`第 ${q.number} 题 · ${state === 'correct' ? '正确' : state === 'wrong' ? '错误' : '未作答'}`}
                    >
                      {q.number}
                    </button>
                  )
                })}
              </div>
              <div className="flex flex-wrap gap-4 mt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> 正确
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400" /> 错误
                </span>
                <span className="flex items-center gap-1.5">
                  <Circle className="w-2.5 h-2.5" /> 未作答
                </span>
              </div>
            </Card>

            {/* 各题型得分 */}
            <div>
              <h3 className="text-base sm:text-lg font-bold mb-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-600" />
                各题型得分明细
                <span className="text-xs text-muted-foreground font-mono-tabular ml-1">SCORE BREAKDOWN</span>
              </h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {currentExam.listening.length > 0 && (
                  <ScoreCard
                    icon={Headphones}
                    label="听力"
                    en="Listening"
                    score={score.listeningScore}
                    total={currentExam.listening.reduce((s, p) => s + p.questions.reduce((a, q) => a + q.points, 0), 0)}
                    color="emerald"
                  />
                )}
                <ScoreCard
                  icon={BookOpen}
                  label={currentExam.category === 'kaoyan1' || currentExam.category === 'kaoyan2' ? '阅读理解' : '仔细阅读'}
                  en="Reading"
                  score={score.readingScore}
                  total={currentExam.reading.reduce((s, p) => s + p.questions.reduce((a, q) => a + q.points, 0), 0)}
                  color="teal"
                />
                <ScoreCard
                  icon={Type}
                  label={currentExam.category === 'kaoyan1' || currentExam.category === 'kaoyan2' ? '英语知识运用' : '选词填空'}
                  en="Cloze"
                  score={score.clozeScore}
                  total={currentExam.bankedCloze?.questions.reduce((a, q) => a + q.points, 0) || 0}
                  color="amber"
                />
                <ScoreCard
                  icon={ListChecks}
                  label="长篇阅读"
                  en="Matching"
                  score={score.matchingScore}
                  total={currentExam.matching?.questions.reduce((a, q) => a + q.points, 0) || 0}
                  color="blue"
                />
              </div>
            </div>

            {/* 主观题自评 */}
            <Card className="p-4 sm:p-5">
              <h3 className="text-base sm:text-lg font-bold mb-3 flex items-center gap-2">
                <PenLine className="w-5 h-5 text-violet-600" />
                主观题自评
                <span className="text-xs text-muted-foreground font-mono-tabular ml-1">SUBJECTIVE SELF-REVIEW</span>
              </h3>
              <p className="text-sm text-muted-foreground mb-4 font-prose leading-relaxed">
                翻译和写作为主观题，请根据下方参考答案与要点自行评分。建议参照评分标准给自己打分。
              </p>

              {/* 翻译参考 */}
              <div className="space-y-4">
                <div className="rounded-lg border p-4 bg-rose-50/40 dark:bg-rose-950/20 border-l-4 border-l-rose-400/60">
                  <div className="flex items-center gap-2 mb-3">
                    <Languages className="w-4 h-4 text-rose-600" />
                    <span className="font-semibold text-sm">翻译题</span>
                    <Badge variant="outline" className="text-[10px] font-mono-tabular ml-auto">
                      你的字数: {translationWords}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mb-1 font-mono-tabular">YOUR TRANSLATION</div>
                  <div className="font-prose text-sm leading-relaxed mb-3 p-3 rounded bg-background/60 min-h-[60px]">
                    {translationAnswer || <span className="text-muted-foreground italic">未作答</span>}
                  </div>
                  <div className="text-xs text-muted-foreground mb-1 font-mono-tabular">REFERENCE · 参考译文</div>
                  <div className="font-prose text-sm leading-relaxed p-3 rounded bg-background/60">
                    {currentExam.translation.referenceAnswer}
                  </div>
                  <div className="text-xs text-muted-foreground mt-3 mb-1 font-mono-tabular">KEY POINTS · 关键翻译点</div>
                  <ul className="space-y-1">
                    {currentExam.translation.keyPoints.map((p, i) => (
                      <li key={i} className="text-xs flex items-start gap-2 font-prose">
                        <span className="text-emerald-600 mt-0.5 shrink-0">✓</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 写作参考 */}
                <div className="rounded-lg border p-4 bg-violet-50/40 dark:bg-violet-950/20 border-l-4 border-l-violet-400/60">
                  <div className="flex items-center gap-2 mb-3">
                    <PenLine className="w-4 h-4 text-violet-600" />
                    <span className="font-semibold text-sm">写作题</span>
                    <Badge variant="outline" className={`text-[10px] font-mono-tabular ml-auto ${writingWords > currentExam.writing.wordLimit ? 'text-red-600 border-red-400' : ''}`}>
                      你的字数: {writingWords} / {currentExam.writing.wordLimit}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mb-1 font-mono-tabular">YOUR ESSAY</div>
                  <div className="font-prose text-sm leading-relaxed mb-3 p-3 rounded bg-background/60 min-h-[60px] whitespace-pre-line">
                    {writingAnswer || <span className="text-muted-foreground italic">未作答</span>}
                  </div>
                  <div className="text-xs text-muted-foreground mb-1 font-mono-tabular">REFERENCE ESSAY · 参考范文</div>
                  <div className="font-prose text-sm leading-relaxed p-3 rounded bg-background/60 whitespace-pre-line">
                    {currentExam.writing.referenceAnswer}
                  </div>
                </div>
              </div>
            </Card>

            {/* 详细解析 */}
            <div>
              <h3 className="text-base sm:text-lg font-bold mb-3 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                客观题详细解析
                <span className="text-xs text-muted-foreground font-mono-tabular ml-1">DETAILED REVIEW</span>
              </h3>

              <div className="space-y-4">
                {currentExam.listening.length > 0 && (
                  <>
                    <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2 font-mono-tabular">
                      <Headphones className="w-4 h-4" /> LISTENING · 听力理解
                    </div>
                    {currentExam.listening.map((p) => (
                      <div key={p.id} className="space-y-2">
                        <div className="text-xs font-medium text-muted-foreground px-1 font-mono-tabular">{p.title}</div>
                        {p.questions.map((q) => (
                          <div key={q.id} id={`review-q-${q.id}`} className="scroll-mt-24 rounded-xl">
                            <QuestionCard question={q} showResult passageId={p.id} />
                          </div>
                        ))}
                      </div>
                    ))}
                  </>
                )}
              </div>

              <div className="mt-6 space-y-4">
                <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2 font-mono-tabular">
                  <Type className="w-4 h-4" /> {currentExam.category === 'kaoyan1' || currentExam.category === 'kaoyan2' ? 'CLOZE · 英语知识运用' : 'CLOZE · 选词填空'}
                </div>
                {currentExam.bankedCloze?.questions.map((q) => (
                  <div key={q.id} id={`review-q-${q.id}`} className="scroll-mt-24 rounded-xl">
                    <QuestionCard question={q} showResult />
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-4">
                <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2 font-mono-tabular">
                  <ListChecks className="w-4 h-4" /> MATCHING · 长篇阅读
                </div>
                {currentExam.matching?.questions.map((q) => (
                  <div key={q.id} id={`review-q-${q.id}`} className="scroll-mt-24 rounded-xl">
                    <MatchingResultCard question={q} />
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-4">
                <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2 font-mono-tabular">
                  <BookOpen className="w-4 h-4" /> READING · 仔细阅读
                </div>
                {currentExam.reading.map((p) => (
                  <div key={p.id} className="space-y-2">
                    <div className="text-xs font-medium text-muted-foreground px-1 font-mono-tabular">{p.title}</div>
                    {p.questions.map((q) => (
                      <div key={q.id} id={`review-q-${q.id}`} className="scroll-mt-24 rounded-xl">
                        <QuestionCard question={q} showResult />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* 底部操作 */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button onClick={exitExam} className="flex-1 gap-2">
                <RotateCcw className="w-4 h-4" /> 再做一次
              </Button>
              <Button variant="outline" onClick={goHome} className="flex-1 gap-2">
                <Home className="w-4 h-4" /> 返回系列库
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ScoreCard({
  icon: Icon,
  label,
  en,
  score,
  total,
  color,
}: {
  icon: typeof Headphones
  label: string
  en: string
  score: number
  total: number
  color: 'emerald' | 'teal' | 'amber' | 'blue'
}) {
  const colorMap = {
    emerald: 'from-emerald-500 to-teal-600',
    teal: 'from-teal-500 to-cyan-600',
    amber: 'from-amber-500 to-orange-600',
    blue: 'from-blue-500 to-indigo-600',
  }
  const percent = total > 0 ? (score / total) * 100 : 0

  return (
    <Card className="p-3 sm:p-4">
      <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br ${colorMap[color]} flex items-center justify-center mb-2`}>
        <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
      </div>
      <div className="text-xs text-muted-foreground font-mono-tabular">{en}</div>
      <div className="text-lg sm:text-xl font-bold font-mono-tabular tabular-nums mt-0.5">
        {Math.round(score)}<span className="text-xs text-muted-foreground font-normal ml-1">/ {Math.round(total)}</span>
      </div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
      <div className="h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
        <div className={`h-full bg-gradient-to-r ${colorMap[color]} transition-all`} style={{ width: `${percent}%` }} />
      </div>
    </Card>
  )
}

function MatchingResultCard({ question }: { question: any }) {
  const { answers } = useExamStore()
  const userAnswer = answers[question.id]?.userAnswer
  const isCorrect = userAnswer === question.answer

  return (
    <Card className={`p-4 ${isCorrect ? 'border-green-300 dark:border-green-800' : 'border-red-300 dark:border-red-800'}`}>
      <div className="flex items-start gap-3">
        <div className={`shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs sm:text-sm font-bold font-mono-tabular ${
          isCorrect ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400'
        }`}>
          {question.number}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-prose text-sm leading-relaxed mb-2">{question.stem}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="outline" className="bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 font-mono-tabular">
              正确: {question.answer}
            </Badge>
            {userAnswer ? (
              <Badge variant="outline" className={`font-mono-tabular ${isCorrect ? 'bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400'}`}>
                你的: {userAnswer}
              </Badge>
            ) : (
              <Badge variant="outline" className="bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-mono-tabular">
                未作答
              </Badge>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
