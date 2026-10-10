'use client'

import { useState, useEffect, useMemo } from 'react'
import { useExamStore } from '@/lib/store'
import { AudioPlayer } from './audio-player'
import { QuestionCard } from './question-card'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  Headphones,
  BookOpen,
  Type,
  ListChecks,
  Languages,
  PenLine,
  ArrowLeft,
  Clock,
  Send,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react'

type SectionKey = 'listening' | 'reading' | 'cloze' | 'matching' | 'translation' | 'writing'

function formatDuration(totalSeconds: number): string {
  if (totalSeconds < 0) totalSeconds = 0
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = Math.floor(totalSeconds % 60)
  if (h > 0) return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function ExamView() {
  const {
    currentExam,
    exitExam,
    submitExam,
    activeSection,
    setActiveSection,
    answers,
    writingAnswer,
    setWritingAnswer,
    translationAnswer,
    setTranslationAnswer,
    showTranscript,
    toggleTranscript,
    startTime,
  } = useExamStore()

  const [remaining, setRemaining] = useState(0)

  // 计时器
  useEffect(() => {
    if (!currentExam || !startTime) return
    const totalSec = currentExam.durationMin * 60

    const update = () => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000)
      setRemaining(Math.max(0, totalSec - elapsed))
    }

    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [currentExam, startTime])

  // 时间到自动提交
  useEffect(() => {
    if (remaining === 0 && currentExam && startTime) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000)
      if (elapsed >= currentExam.durationMin * 60) {
        submitExam()
      }
    }
  }, [remaining, currentExam, startTime, submitExam])

  const sections = useMemo(() => {
    if (!currentExam) return []
    return [
      { key: 'listening' as SectionKey, label: '听力', icon: Headphones, count: currentExam.listening.reduce((s, p) => s + p.questions.length, 0) },
      { key: 'cloze' as SectionKey, label: '选词填空', icon: Type, count: currentExam.bankedCloze?.questions.length || 0 },
      { key: 'matching' as SectionKey, label: '长篇阅读', icon: ListChecks, count: currentExam.matching?.statements.length || 0 },
      { key: 'reading' as SectionKey, label: '仔细阅读', icon: BookOpen, count: currentExam.reading.reduce((s, p) => s + p.questions.length, 0) },
      { key: 'translation' as SectionKey, label: '翻译', icon: Languages, count: 1 },
      { key: 'writing' as SectionKey, label: '写作', icon: PenLine, count: 1 },
    ]
  }, [currentExam])

  if (!currentExam) return null

  // 计算已答数量
  const answeredCount = Object.keys(answers).length
  const totalObjective =
    currentExam.listening.reduce((s, p) => s + p.questions.length, 0) +
    currentExam.reading.reduce((s, p) => s + p.questions.length, 0) +
    (currentExam.bankedCloze?.questions.length || 0) +
    (currentExam.matching?.statements.length || 0)

  return (
    <div className="min-h-screen flex flex-col bg-muted/20">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="container mx-auto px-3 sm:px-6 lg:px-8">
          <div className="h-14 sm:h-16 flex items-center justify-between gap-2">
            <Button variant="ghost" size="sm" onClick={exitExam} className="gap-1 shrink-0">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">退出</span>
            </Button>

            <div className="flex-1 min-w-0 text-center">
              <h1 className="text-xs sm:text-sm font-semibold truncate">{currentExam.title}</h1>
              <p className="text-[10px] sm:text-xs text-muted-foreground hidden sm:block">
                已答 {answeredCount} / {totalObjective} 题
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className={`flex items-center gap-1 px-2 sm:px-3 py-1 rounded-md text-xs sm:text-sm font-mono tabular-nums ${
                remaining < 300 ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400' : 'bg-muted'
              }`}>
                <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                {formatDuration(remaining)}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 桌面端左侧导航 + 移动端顶部标签栏 */}
      <div className="flex-1">
        <div className="container mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="lg:flex lg:gap-6 lg:items-start">
            {/* 桌面端侧边栏 */}
            <aside className="hidden lg:block w-56 shrink-0 lg:sticky lg:top-20">
              <Card className="p-3">
                <div className="text-xs font-semibold text-muted-foreground mb-2 px-2">题型导航</div>
                <nav className="space-y-1">
                  {sections.map((s) => {
                    const Icon = s.icon
                    const isActive = activeSection === s.key
                    return (
                      <button
                        key={s.key}
                        onClick={() => setActiveSection(s.key)}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors text-left ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 font-medium'
                            : 'hover:bg-muted'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="flex-1">{s.label}</span>
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                          {s.count}
                        </Badge>
                      </button>
                    )
                  })}
                </nav>

                <div className="mt-4 pt-4 border-t">
                  <div className="text-xs text-muted-foreground mb-2 px-2">答题进度</div>
                  <div className="px-2">
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
                        style={{ width: `${totalObjective > 0 ? (answeredCount / totalObjective) * 100 : 0}%` }}
                      />
                    </div>
                    <div className="mt-1.5 text-xs text-muted-foreground">
                      {answeredCount} / {totalObjective}
                    </div>
                  </div>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button className="w-full mt-4 gap-1.5" size="sm">
                        <Send className="w-4 h-4" /> 交卷
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>确认交卷？</AlertDialogTitle>
                        <AlertDialogDescription>
                          交卷后将进入答题卡评分页面，主观题（翻译、写作）需要您自行对照参考答案评分。
                          <br />
                          已答客观题: {answeredCount} / {totalObjective}
                          {answeredCount < totalObjective && (
                            <span className="block mt-2 text-amber-600 dark:text-amber-400">
                              还有 {totalObjective - answeredCount} 题未作答
                            </span>
                          )}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>继续答题</AlertDialogCancel>
                        <AlertDialogAction onClick={submitExam}>确认交卷</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            </aside>

            {/* 主答题区 */}
            <main className="flex-1 min-w-0 pb-24 lg:pb-0">
              {/* 移动端题型切换条 */}
              <div className="lg:hidden -mx-3 sm:-mx-6 px-3 sm:px-6 mb-4 sticky top-14 sm:top-16 z-30 bg-background/95 backdrop-blur py-2 border-b">
                <div className="flex gap-2 overflow-x-auto custom-scrollbar-x pb-1">
                  {sections.map((s) => {
                    const Icon = s.icon
                    const isActive = activeSection === s.key
                    return (
                      <button
                        key={s.key}
                        onClick={() => setActiveSection(s.key)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                          isActive
                            ? 'bg-emerald-500 text-white'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {s.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {activeSection === 'listening' && <ListeningSection />}
              {activeSection === 'reading' && <ReadingSection />}
              {activeSection === 'cloze' && currentExam.bankedCloze && <ClozeSection />}
              {activeSection === 'matching' && currentExam.matching && <MatchingSection />}
              {activeSection === 'translation' && <TranslationSection />}
              {activeSection === 'writing' && <WritingSection />}

              {/* 桌面端底部分页 */}
              <div className="hidden lg:flex items-center justify-between mt-6 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => {
                    const idx = sections.findIndex((s) => s.key === activeSection)
                    if (idx > 0) setActiveSection(sections[idx - 1].key)
                  }}
                  disabled={sections[0].key === activeSection}
                  className="gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> 上一题型
                </Button>
                <span className="text-sm text-muted-foreground">
                  {sections.findIndex((s) => s.key === activeSection) + 1} / {sections.length}
                </span>
                <Button
                  variant="outline"
                  onClick={() => {
                    const idx = sections.findIndex((s) => s.key === activeSection)
                    if (idx < sections.length - 1) setActiveSection(sections[idx + 1].key)
                  }}
                  disabled={sections[sections.length - 1].key === activeSection}
                  className="gap-1"
                >
                  下一题型 <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* 移动端底部交卷按钮 */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button className="w-full gap-1.5">
              <Send className="w-4 h-4" /> 交卷（已答 {answeredCount} / {totalObjective}）
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认交卷？</AlertDialogTitle>
              <AlertDialogDescription>
                交卷后将进入评分页面，主观题需自行对照参考答案评分。
                {answeredCount < totalObjective && (
                  <span className="block mt-2 text-amber-600 dark:text-amber-400">
                    还有 {totalObjective - answeredCount} 题未作答
                  </span>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>继续答题</AlertDialogCancel>
              <AlertDialogAction onClick={submitExam}>确认交卷</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

// ============================================================
// 听力 Section
// ============================================================
function ListeningSection() {
  const { currentExam, showTranscript, toggleTranscript } = useExamStore()
  if (!currentExam) return null

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={Headphones}
        title="听力理解"
        subtitle="Part I · Listening Comprehension"
        description="本部分包含短篇新闻、长对话和短文听力。请佩戴耳机，根据音频内容作答。可点击「查看原文」对照听力原文。"
      />

      {currentExam.listening.map((passage, idx) => (
        <div key={passage.id} className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              Section {String.fromCharCode(65 + idx)}
            </Badge>
            <h3 className="font-semibold text-sm sm:text-base">{passage.title}</h3>
          </div>

          <AudioPlayer
            audioUrl={passage.audioUrl}
            title={passage.title}
            transcript={passage.transcript}
            durationSec={passage.durationSec}
            showTranscript={!!showTranscript[passage.id]}
            onToggleTranscript={() => toggleTranscript(passage.id)}
          />

          <div className="space-y-3">
            {passage.questions.map((q) => (
              <QuestionCard key={q.id} question={q} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ============================================================
// 阅读 Section
// ============================================================
function ReadingSection() {
  const { currentExam } = useExamStore()
  if (!currentExam) return null

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={BookOpen}
        title="仔细阅读"
        subtitle="Section C · Reading in Depth"
        description="本部分包含 2 篇阅读文章，每篇 5 道选择题。请阅读文章后作答。"
      />

      {currentExam.reading.map((passage, idx) => (
        <div key={passage.id} className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">Passage {idx + 1}</Badge>
            <h3 className="font-semibold text-sm sm:text-base">{passage.title}</h3>
          </div>

          <Card className="p-4 sm:p-6 bg-muted/30">
            <div className="prose prose-sm max-w-none">
              <div className="text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {passage.passage}
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            {passage.questions.map((q) => (
              <QuestionCard key={q.id} question={q} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ============================================================
// 选词填空 Section
// ============================================================
function ClozeSection() {
  const { currentExam } = useExamStore()
  if (!currentExam?.bankedCloze) return null
  const cloze = currentExam.bankedCloze

  // 将带 {{n}} 的文段拆分为段
  const parts = cloze.passage.split(/(\{\{\d+\}\})/g)

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={Type}
        title="选词填空"
        subtitle="Section A · Banked Cloze"
        description="从下列词汇中选择最合适的填入文中空白处。每个词只能使用一次。"
      />

      {/* 词库 */}
      <Card className="p-4 bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900">
        <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-2">
          WORD BANK 词库
        </div>
        <div className="flex flex-wrap gap-2">
          {cloze.wordBank.map((w, i) => (
            <Badge
              key={i}
              variant="outline"
              className="text-sm py-1 px-2.5 bg-white dark:bg-background"
            >
              <span className="text-xs text-muted-foreground mr-1">{String.fromCharCode(65 + i)}.</span>
              {w}
            </Badge>
          ))}
        </div>
      </Card>

      {/* 文段 */}
      <Card className="p-4 sm:p-6">
        <div className="text-sm sm:text-base leading-loose">
          {parts.map((part, i) => {
            const match = part.match(/\{\{(\d+)\}\}/)
            if (match) {
              const blankNum = parseInt(match[1])
              const q = cloze.questions[blankNum - 1]
              return (
                <span key={i} className="inline-block mx-1 align-middle">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border-2 border-dashed border-amber-400 bg-amber-50 dark:bg-amber-950/30">
                    <span className="text-xs text-amber-700 dark:text-amber-400 font-semibold">
                      {q.number}
                    </span>
                    <BlankAnswer question={q} />
                  </span>
                </span>
              )
            }
            return <span key={i}>{part}</span>
          })}
        </div>
      </Card>

      {/* 题目列表（用于查看解析） */}
      <div className="space-y-3">
        {cloze.questions.map((q) => (
          <QuestionCard key={q.id} question={q} />
        ))}
      </div>
    </div>
  )
}

function BlankAnswer({ question }: { question: { id: string; number: number } }) {
  const { answers, answerQuestion } = useExamStore()
  const userAnswer = answers[question.id]?.userAnswer

  return (
    <select
      value={userAnswer || ''}
      onChange={(e) => answerQuestion(question.id, e.target.value)}
      className="bg-transparent border-0 outline-none text-xs font-semibold cursor-pointer min-w-[60px]"
    >
      <option value="">选择</option>
      {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((k) => (
        <option key={k} value={k}>{k}</option>
      ))}
    </select>
  )
}

// ============================================================
// 长篇阅读匹配 Section
// ============================================================
function MatchingSection() {
  const { currentExam } = useExamStore()
  if (!currentExam?.matching) return null
  const matching = currentExam.matching

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={ListChecks}
        title="长篇阅读"
        subtitle="Section B · Matching"
        description="阅读以下长篇文章，将题目中的 10 个句子与对应段落（A-H）匹配。每个段落可能对应多个句子，也可能不对应任何句子。"
      />

      {/* 段落标签提示 */}
      <Card className="p-3 bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-muted-foreground">可选段落:</span>
          {matching.paragraphLabels.map((l) => (
            <Badge key={l} variant="outline" className="text-[10px]">{l}</Badge>
          ))}
        </div>
      </Card>

      {/* 长篇文章 */}
      <Card className="p-4 sm:p-6">
        <div className="space-y-3 text-sm sm:text-base leading-relaxed">
          {matching.passage.split('\n\n').map((para, i) => (
            <p key={i} className="leading-relaxed">
              {para}
            </p>
          ))}
        </div>
      </Card>

      {/* 题目列表 */}
      <div className="space-y-3">
        <div className="text-sm font-semibold text-muted-foreground">
          题目（将每个句子与对应段落匹配）
        </div>
        {matching.statements.map((q) => (
          <MatchingQuestionCard key={q.id} question={q} />
        ))}
      </div>
    </div>
  )
}

function MatchingQuestionCard({ question }: { question: any }) {
  const { answers, answerQuestion } = useExamStore()
  const userAnswer = answers[question.id]?.userAnswer

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div className="shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs sm:text-sm font-bold bg-muted">
          {question.number}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm leading-relaxed mb-3">{question.stem}</p>
          <div className="flex flex-wrap gap-1.5">
            {question.options.map((opt: any) => (
              <button
                key={opt.key}
                onClick={() => answerQuestion(question.id, opt.key)}
                className={`w-9 h-9 rounded-md border-2 text-sm font-semibold transition-all ${
                  userAnswer === opt.key
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                    : 'border-border hover:border-emerald-400'
                }`}
              >
                {opt.key}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}

// ============================================================
// 翻译 Section
// ============================================================
function TranslationSection() {
  const { currentExam, translationAnswer, setTranslationAnswer } = useExamStore()
  if (!currentExam) return null
  const t = currentExam.translation

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={Languages}
        title="翻译"
        subtitle="Part IV · Translation"
        description="请将下面的中文段落翻译成英语。考试时长 30 分钟，建议字数 130-160 词。"
      />

      <Card className="p-4 sm:p-6 bg-rose-50/30 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900">
        <div className="text-xs font-semibold text-rose-700 dark:text-rose-400 mb-2">
          请翻译以下内容
        </div>
        <p className="text-base sm:text-lg leading-relaxed">{t.sourceText}</p>
      </Card>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium">你的翻译</label>
          <span className="text-xs text-muted-foreground">
            {translationAnswer.split(/\s+/).filter(Boolean).length} 词
          </span>
        </div>
        <textarea
          value={translationAnswer}
          onChange={(e) => setTranslationAnswer(e.target.value)}
          placeholder="在此输入你的英文翻译..."
          className="w-full min-h-[200px] sm:min-h-[260px] p-4 rounded-lg border bg-background text-sm leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>
    </div>
  )
}

// ============================================================
// 写作 Section
// ============================================================
function WritingSection() {
  const { currentExam, writingAnswer, setWritingAnswer } = useExamStore()
  if (!currentExam) return null
  const w = currentExam.writing

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={PenLine}
        title="写作"
        subtitle="Part V · Writing"
        description={`请根据以下要求撰写英语作文，字数要求 ${w.wordLimit} 词以内。考试时长 30 分钟。`}
      />

      <Card className="p-4 sm:p-6 bg-violet-50/30 dark:bg-violet-950/20 border-violet-200 dark:border-violet-900">
        <div className="text-xs font-semibold text-violet-700 dark:text-violet-400 mb-2">
          题目要求
        </div>
        <p className="text-sm sm:text-base leading-relaxed mb-3">{w.prompt}</p>
        {w.outline && (
          <div className="mt-3 pt-3 border-t border-violet-200 dark:border-violet-800">
            <div className="text-xs text-muted-foreground mb-1">写作提纲:</div>
            <p className="text-sm whitespace-pre-line leading-relaxed">{w.outline}</p>
          </div>
        )}
      </Card>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium">你的作文</label>
          <span className={`text-xs ${writingAnswer.split(/\s+/).filter(Boolean).length > w.wordLimit ? 'text-red-600' : 'text-muted-foreground'}`}>
            {writingAnswer.split(/\s+/).filter(Boolean).length} / {w.wordLimit} 词
          </span>
        </div>
        <textarea
          value={writingAnswer}
          onChange={(e) => setWritingAnswer(e.target.value)}
          placeholder="在此输入你的英文作文..."
          className="w-full min-h-[260px] sm:min-h-[320px] p-4 rounded-lg border bg-background text-sm leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>
    </div>
  )
}

// ============================================================
// 共用: Section 头部
// ============================================================
function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  description,
}: {
  icon: typeof Headphones
  title: string
  subtitle: string
  description: string
}) {
  return (
    <Card className="p-4 sm:p-5 bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/20 border-emerald-200 dark:border-emerald-900">
      <div className="flex items-start gap-3">
        <div className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold">{title}</h2>
          <p className="text-[10px] sm:text-xs text-muted-foreground font-mono tracking-wide mt-0.5">{subtitle}</p>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed">{description}</p>
        </div>
      </div>
    </Card>
  )
}
