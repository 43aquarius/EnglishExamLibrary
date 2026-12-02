'use client'

import { useExamStore } from '@/lib/store'
import type { Question } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, XCircle, AlertCircle, BookOpen, Sparkles, PlayCircle } from 'lucide-react'
import { seekPassageAudio } from '@/lib/audio-bus'
import { formatTime } from './audio-player'

interface QuestionCardProps {
  question: Question
  showResult?: boolean
  /** 听力题：所属 passage id（用于「听本题」音频定位） */
  passageId?: string
}

const optionStyles = {
  default: 'border-border hover:border-line-2 hover:bg-accent',
  selected: 'border-foreground bg-accent',
  correct: 'border-success bg-success/15 dark:bg-success/15',
  wrong: 'border-destructive bg-destructive/15 dark:bg-destructive/15',
  missed: 'border-warning bg-warning/15 dark:bg-warning/15',
}

function getOptionStyle(
  optionKey: string,
  selected: string | undefined,
  correctAnswer: string,
  showResult: boolean
): string {
  if (!showResult) {
    return selected === optionKey ? optionStyles.selected : optionStyles.default
  }
  // 结果展示模式
  if (optionKey === correctAnswer) return optionStyles.correct
  if (optionKey === selected && selected !== correctAnswer) return optionStyles.wrong
  return optionStyles.default
}

export function QuestionCard({ question, showResult = false, passageId }: QuestionCardProps) {
  const { answers, answerQuestion, showTranslation } = useExamStore()
  const userAnswer = answers[question.id]?.userAnswer

  const handleSelect = (key: string) => {
    if (showResult) return
    answerQuestion(question.id, key)
  }

  const isCorrect = showResult && userAnswer === question.answer
  const isWrong = showResult && userAnswer !== undefined && userAnswer !== question.answer
  const isMissed = showResult && userAnswer === undefined

  const canSeekAudio = !!passageId && typeof question.audioStart === 'number'

  return (
    <Card className="p-4 sm:p-5">
      {/* 题号 + 题干 */}
      <div className="flex items-start gap-3 mb-4">
        <div
          className={`shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs sm:text-sm font-bold ${
            isCorrect
              ? 'bg-success/15 text-success dark:bg-success/15 dark:text-success'
              : isWrong
              ? 'bg-destructive/15 text-destructive dark:bg-destructive/15 dark:text-destructive'
              : isMissed
              ? 'bg-warning/15 text-warning dark:bg-warning/15 dark:text-warning'
              : 'bg-muted text-muted-foreground'
          }`}
        >
          {question.number}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm sm:text-base leading-relaxed font-medium">
            {question.stem}
            {canSeekAudio && (
              <button
                type="button"
                onClick={() => seekPassageAudio(passageId!, question.audioStart!)}
                className="ml-2 inline-flex items-center gap-1 align-middle px-1.5 py-0.5 rounded text-[10px] font-mono-tabular text-fg-2 border border-border rounded-full hover:bg-accent hover:text-foreground transition-colors"
                title={`从 ${formatTime(question.audioStart!)} 处播放本题`}
              >
                <PlayCircle className="w-3 h-3" />
                听本题 {formatTime(question.audioStart!)}
              </button>
            )}
          </p>
          {/* 题干中文翻译 */}
          {showTranslation && question.stemZh && (
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{question.stemZh}</p>
          )}
          {showResult && (
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              {isCorrect && (
                <Badge variant="outline" className="gap-1 text-success border-success bg-success/15 dark:bg-success/15 dark:text-success">
                  <CheckCircle2 className="w-3 h-3" /> 正确
                </Badge>
              )}
              {isWrong && (
                <Badge variant="outline" className="gap-1 text-destructive border-destructive bg-destructive/15 dark:bg-destructive/15 dark:text-destructive">
                  <XCircle className="w-3 h-3" /> 错误
                </Badge>
              )}
              {isMissed && (
                <Badge variant="outline" className="gap-1 text-warning border-warning bg-warning/15 dark:bg-warning/15 dark:text-warning">
                  <AlertCircle className="w-3 h-3" /> 未作答
                </Badge>
              )}
              <Badge variant="secondary" className="text-xs">
                {question.points} 分
              </Badge>
            </div>
          )}
        </div>
      </div>

      {/* 选项 */}
      {question.options && (
        <div className="space-y-2 ml-10 sm:ml-11">
          {question.options.map((opt, j) => {
            const style = getOptionStyle(opt.key, userAnswer, question.answer, showResult)
            return (
              <button
                key={opt.key}
                onClick={() => handleSelect(opt.key)}
                disabled={showResult}
                className={`w-full flex items-start gap-3 p-3 rounded-lg border-2 transition-all text-left ${
                  style
                } ${showResult ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <span
                  className={`shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold ${
                    opt.key === question.answer && showResult
                      ? 'bg-foreground text-background'
                      : opt.key === userAnswer && showResult && opt.key !== question.answer
                      ? 'bg-destructive text-background'
                      : opt.key === userAnswer && !showResult
                      ? 'bg-foreground text-background'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {opt.key}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm leading-relaxed pt-0.5">{opt.text}</span>
                  {showTranslation && question.optionsZh?.[j] && (
                    <span className="block mt-1 text-xs text-muted-foreground leading-relaxed">{question.optionsZh[j]}</span>
                  )}
                </span>
                {showResult && opt.key === question.answer && (
                  <CheckCircle2 className="w-4 h-4 ml-auto text-success shrink-0 mt-0.5" />
                )}
                {showResult && opt.key === userAnswer && opt.key !== question.answer && (
                  <XCircle className="w-4 h-4 ml-auto text-destructive shrink-0 mt-0.5" />
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* 解析 */}
      {showResult && question.explanation && (
        <div className="mt-4 ml-10 sm:ml-11 p-3 rounded-lg bg-muted/50 border-l-4 border-success">
          <div className="text-xs font-semibold text-success dark:text-success mb-2 flex items-center gap-1.5">
            <BookOpen className="w-3 h-3" />
            详细解析 EXPLANATION
          </div>
          <p className="text-sm text-foreground/80 leading-relaxed font-prose whitespace-pre-line">
            {question.explanation}
          </p>
          {question.keywords && question.keywords.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted-foreground font-mono-tabular">关键词：</span>
              {question.keywords.map((kw, i) => (
                <Badge key={i} variant="outline" className="text-[10px] gap-0.5 font-mono-tabular bg-success/15 dark:bg-success/15 text-success dark:text-success border-success dark:border-success">
                  <Sparkles className="w-2.5 h-2.5" />
                  {kw}
                </Badge>
              ))}
            </div>
          )}
          <div className="mt-2 text-xs text-muted-foreground pt-2 border-t border-border/40">
            正确答案: <span className="font-bold text-success dark:text-success font-mono-tabular">{question.answer}</span>
            {userAnswer && userAnswer !== question.answer && (
              <span className="ml-3">你的答案: <span className="font-bold text-destructive font-mono-tabular">{userAnswer}</span></span>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}
