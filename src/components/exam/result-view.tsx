'use client'

import { useExamStore, calculateScore } from '@/lib/store'
import { QuestionCard } from './question-card'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
} from 'lucide-react'

export function ResultView() {
  const { currentExam, answers, writingAnswer, translationAnswer, exitExam, goHome } = useExamStore()
  if (!currentExam) return null

  const score = calculateScore(currentExam, answers)

  // 主观题字数统计
  const writingWords = writingAnswer.split(/\s+/).filter(Boolean).length
  const translationWords = translationAnswer.split(/\s+/).filter(Boolean).length

  const passScore = currentExam.category === 'kaoyan' ? 50 : 425
  const isPassed = score.totalScore >= passScore
  const accuracy = score.totalCount > 0 ? (score.correctCount / score.totalCount) * 100 : 0

  return (
    <div className="min-h-screen flex flex-col bg-muted/20">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={goHome} className="gap-1">
            <ArrowLeft className="w-4 h-4" /> 首页
          </Button>
          <h1 className="text-sm sm:text-base font-semibold truncate flex-1 text-center">
            {currentExam.title} · 答题报告
          </h1>
          <div className="w-16" />
        </div>
      </header>

      <div className="flex-1 py-6 sm:py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* 总分卡片 */}
            <Card className={`overflow-hidden ${isPassed ? 'border-emerald-300 dark:border-emerald-800' : 'border-amber-300 dark:border-amber-800'}`}>
              <div className={`p-6 sm:p-8 bg-gradient-to-br ${isPassed ? 'from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40' : 'from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/40'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                  {/* 分数 */}
                  <div className="flex items-center gap-4">
                    <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center ${isPassed ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : 'bg-gradient-to-br from-amber-500 to-orange-600'}`}>
                      <Trophy className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm text-muted-foreground font-medium">
                        客观题得分
                      </div>
                      <div className="text-3xl sm:text-4xl font-bold tabular-nums">
                        {Math.round(score.totalScore)}
                        <span className="text-base sm:text-lg text-muted-foreground font-normal ml-1">
                          / {currentExam.totalScore}
                        </span>
                      </div>
                      <Badge variant={isPassed ? 'default' : 'secondary'} className={`mt-1 ${isPassed ? 'bg-emerald-600' : 'bg-amber-600'} text-white`}>
                        {isPassed ? '已过线' : '未过线'} · 及格线 {passScore}
                      </Badge>
                    </div>
                  </div>

                  {/* 统计数据 */}
                  <div className="flex-1 grid grid-cols-3 gap-3 sm:gap-4">
                    <div className="text-center p-3 rounded-xl bg-white/60 dark:bg-background/60">
                      <CheckCircle2 className="w-5 h-5 mx-auto mb-1 text-emerald-600" />
                      <div className="text-xl sm:text-2xl font-bold tabular-nums">{score.correctCount}</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">答对题数</div>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-white/60 dark:bg-background/60">
                      <XCircle className="w-5 h-5 mx-auto mb-1 text-red-500" />
                      <div className="text-xl sm:text-2xl font-bold tabular-nums">{score.totalCount - score.correctCount}</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">答错题数</div>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-white/60 dark:bg-background/60">
                      <Target className="w-5 h-5 mx-auto mb-1 text-blue-500" />
                      <div className="text-xl sm:text-2xl font-bold tabular-nums">{accuracy.toFixed(0)}%</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">正确率</div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* 各题型得分 */}
            <div>
              <h3 className="text-base sm:text-lg font-bold mb-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-600" />
                各题型得分明细
              </h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <ScoreCard
                  icon={Headphones}
                  label="听力"
                  score={score.listeningScore}
                  total={currentExam.listening.reduce((s, p) => s + p.questions.reduce((a, q) => a + q.points, 0), 0)}
                  color="emerald"
                />
                <ScoreCard
                  icon={BookOpen}
                  label="仔细阅读"
                  score={score.readingScore}
                  total={currentExam.reading.reduce((s, p) => s + p.questions.reduce((a, q) => a + q.points, 0), 0)}
                  color="teal"
                />
                <ScoreCard
                  icon={Type}
                  label="选词填空"
                  score={score.clozeScore}
                  total={currentExam.bankedCloze?.questions.reduce((a, q) => a + q.points, 0) || 0}
                  color="amber"
                />
                <ScoreCard
                  icon={ListChecks}
                  label="长篇阅读"
                  score={score.matchingScore}
                  total={currentExam.matching?.statements.reduce((a, q) => a + q.points, 0) || 0}
                  color="blue"
                />
              </div>
            </div>

            {/* 主观题评分提示 */}
            <Card className="p-4 sm:p-5">
              <h3 className="text-base sm:text-lg font-bold mb-3 flex items-center gap-2">
                <PenLine className="w-5 h-5 text-violet-600" />
                主观题自评（翻译 & 写作）
              </h3>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                翻译和写作为主观题，需要您根据下方参考答案与要点自行评分。建议参照评分标准给自己打分。
              </p>

              {/* 翻译参考 */}
              <div className="space-y-4">
                <div className="rounded-lg border p-4 bg-rose-50/40 dark:bg-rose-950/20">
                  <div className="flex items-center gap-2 mb-3">
                    <Languages className="w-4 h-4 text-rose-600" />
                    <span className="font-semibold text-sm">翻译题</span>
                    <Badge variant="outline" className="text-[10px]">你的字数: {translationWords}</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mb-1">你的翻译：</div>
                  <div className="text-sm leading-relaxed mb-3 p-3 rounded bg-background/60 min-h-[60px]">
                    {translationAnswer || <span className="text-muted-foreground italic">未作答</span>}
                  </div>
                  <div className="text-xs text-muted-foreground mb-1">参考译文：</div>
                  <div className="text-sm leading-relaxed p-3 rounded bg-background/60">
                    {currentExam.translation.referenceAnswer}
                  </div>
                  <div className="text-xs text-muted-foreground mt-3 mb-1">关键翻译点：</div>
                  <ul className="space-y-1">
                    {currentExam.translation.keyPoints.map((p, i) => (
                      <li key={i} className="text-xs flex items-start gap-2">
                        <span className="text-emerald-600 mt-0.5">✓</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 写作参考 */}
                <div className="rounded-lg border p-4 bg-violet-50/40 dark:bg-violet-950/20">
                  <div className="flex items-center gap-2 mb-3">
                    <PenLine className="w-4 h-4 text-violet-600" />
                    <span className="font-semibold text-sm">写作题</span>
                    <Badge variant="outline" className="text-[10px]">你的字数: {writingWords} / {currentExam.writing.wordLimit}</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mb-1">你的作文：</div>
                  <div className="text-sm leading-relaxed mb-3 p-3 rounded bg-background/60 min-h-[60px] whitespace-pre-line">
                    {writingAnswer || <span className="text-muted-foreground italic">未作答</span>}
                  </div>
                  <div className="text-xs text-muted-foreground mb-1">参考范文：</div>
                  <div className="text-sm leading-relaxed p-3 rounded bg-background/60 whitespace-pre-line">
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
              </h3>

              {/* 听力解析 */}
              <div className="space-y-4">
                <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                  <Headphones className="w-4 h-4" /> 听力理解
                </div>
                {currentExam.listening.map((p) => (
                  <div key={p.id} className="space-y-2">
                    <div className="text-xs font-medium text-muted-foreground px-1">{p.title}</div>
                    {p.questions.map((q) => (
                      <QuestionCard key={q.id} question={q} showResult />
                    ))}
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-4">
                <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                  <Type className="w-4 h-4" /> 选词填空
                </div>
                {currentExam.bankedCloze?.questions.map((q) => (
                  <QuestionCard key={q.id} question={q} showResult />
                ))}
              </div>

              <div className="mt-6 space-y-4">
                <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                  <ListChecks className="w-4 h-4" /> 长篇阅读
                </div>
                {currentExam.matching?.statements.map((q) => (
                  <MatchingResultCard key={q.id} question={q} />
                ))}
              </div>

              <div className="mt-6 space-y-4">
                <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> 仔细阅读
                </div>
                {currentExam.reading.map((p) => (
                  <div key={p.id} className="space-y-2">
                    <div className="text-xs font-medium text-muted-foreground px-1">{p.title}</div>
                    {p.questions.map((q) => (
                      <QuestionCard key={q.id} question={q} showResult />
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
                <Home className="w-4 h-4" /> 返回首页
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
  score,
  total,
  color,
}: {
  icon: typeof Headphones
  label: string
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
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-lg sm:text-xl font-bold tabular-nums mt-0.5">
        {Math.round(score)}<span className="text-xs text-muted-foreground font-normal ml-1">/ {Math.round(total)}</span>
      </div>
      <div className="h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
        <div className={`h-full bg-gradient-to-r ${colorMap[color]}`} style={{ width: `${percent}%` }} />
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
        <div className={`shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs sm:text-sm font-bold ${
          isCorrect ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400'
        }`}>
          {question.number}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm leading-relaxed mb-2">{question.stem}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="outline" className="bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400">
              正确: {question.answer}
            </Badge>
            {userAnswer ? (
              <Badge variant="outline" className={isCorrect ? 'bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400'}>
                你的: {userAnswer}
              </Badge>
            ) : (
              <Badge variant="outline" className="bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400">
                未作答
              </Badge>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
