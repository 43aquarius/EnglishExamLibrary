'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useExamStore } from '@/lib/store'
import { AudioPlayer } from './audio-player'
import { QuestionCard } from './question-card'
import { AnalysisPanel } from './analysis-panel'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/theme-toggle'
import { NotePanel } from './note-panel'
import { AnnotationOverlay } from './annotation-overlay'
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
  Pen,
  ArrowLeft,
  Clock,
  Send,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  BookMarked,
  FileText,
  ExternalLink,
  EyeOff,
} from 'lucide-react'
import { findPdfsForExam } from '@/lib/real-exam-pdfs'
import { Headphones as HeadphonesIcon } from 'lucide-react'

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
    completedSections,
    markSectionComplete,
  } = useExamStore()

  const [annotationMode, setAnnotationMode] = useState(false)

  const [remaining, setRemaining] = useState(0)
  const contentRef = useRef<HTMLDivElement>(null)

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

  useEffect(() => {
    if (remaining === 0 && currentExam && startTime) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000)
      if (elapsed >= currentExam.durationMin * 60) {
        submitExam()
      }
    }
  }, [remaining, currentExam, startTime, submitExam])

  // 滚动监听 - 标记章节完成（>= 80%）
  useEffect(() => {
    const el = contentRef.current
    if (!el) return
    const handleScroll = () => {
      const scrollProgress = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)
      if (scrollProgress >= 0.8 && !completedSections.has(activeSection)) {
        markSectionComplete(activeSection)
      }
    }
    el.addEventListener('scroll', handleScroll)
    return () => el.removeEventListener('scroll', handleScroll)
  }, [activeSection, completedSections, markSectionComplete])

  // 切换题型时滚动到顶部
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [activeSection])

  const sections = useMemo(() => {
    if (!currentExam) return []
    const isKaoyan = currentExam.category === 'kaoyan1' || currentExam.category === 'kaoyan2'
    const list: Array<{ key: SectionKey; label: string; en: string; icon: typeof Headphones; count: number }> = []
    // 听力（仅四六级）
    if (!isKaoyan) {
      list.push({
        key: 'listening',
        label: '听力',
        en: 'Listening',
        icon: Headphones,
        count: currentExam.listening.reduce((s, p) => s + p.questions.length, 0),
      })
    }
    // 完形填空/选词填空
    list.push({
      key: 'cloze',
      label: isKaoyan ? '英语知识运用' : '选词填空',
      en: isKaoyan ? 'Use of English' : 'Banked Cloze',
      icon: Type,
      count: currentExam.bankedCloze?.questions.length || 0,
    })
    // 阅读B/长篇阅读匹配
    list.push({
      key: 'matching',
      label: isKaoyan ? '阅读新题型' : '长篇阅读',
      en: isKaoyan ? 'Reading Part B' : 'Matching',
      icon: ListChecks,
      count: currentExam.matching?.questions.length || 0,
    })
    // 阅读A/仔细阅读
    list.push({
      key: 'reading',
      label: isKaoyan ? '阅读理解' : '仔细阅读',
      en: isKaoyan ? 'Reading Comprehension' : 'Reading',
      icon: BookOpen,
      count: currentExam.reading.reduce((s, p) => s + p.questions.length, 0),
    })
    // 翻译
    list.push({
      key: 'translation',
      label: '翻译',
      en: 'Translation',
      icon: Languages,
      count: 1,
    })
    // 写作
    list.push({
      key: 'writing',
      label: '写作',
      en: 'Writing',
      icon: PenLine,
      count: 1,
    })
    return list
  }, [currentExam])

  if (!currentExam) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <div className="w-12 h-12 rounded-full border-4 border-emerald-500/30 border-t-emerald-500 animate-spin" />
        <p className="text-sm text-muted-foreground font-mono-tabular">加载真题中...</p>
        <p className="text-xs text-muted-foreground/60">正在获取真实听力数据</p>
      </div>
    )
  }

  const answeredCount = Object.keys(answers).length
  const totalObjective =
    currentExam.listening.reduce((s, p) => s + p.questions.length, 0) +
    currentExam.reading.reduce((s, p) => s + p.questions.length, 0) +
    (currentExam.bankedCloze?.questions.length || 0) +
    (currentExam.matching?.questions.length || 0)

  const completedCount = completedSections.size
  const totalSections = sections.length
  const isLowTime = remaining < 300

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* 顶部导航 - 紧凑型 */}
      <header className="shrink-0 border-b border-border/60 bg-background/95 backdrop-blur-md z-40">
        <div className="container mx-auto px-3 sm:px-6 lg:px-8">
          <div className="h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
            <Button variant="ghost" size="sm" onClick={exitExam} className="gap-1 shrink-0">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">退出</span>
            </Button>

            <div className="flex-1 min-w-0 text-center">
              <h1 className="text-xs sm:text-sm font-semibold truncate">{currentExam.title}</h1>
              <p className="text-[10px] sm:text-xs text-muted-foreground font-mono-tabular hidden sm:block">
                CHAPTER · {answeredCount}/{totalObjective} answered · {completedCount}/{totalSections} sections
              </p>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-md text-xs sm:text-sm font-mono-tabular tabular-nums ${
                isLowTime ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400' : 'bg-muted'
              }`}>
                <Clock className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isLowTime ? 'animate-pulse' : ''}`} />
                {formatDuration(remaining)}
              </div>
              {/* 真题 PDF 快速入口 */}
              {(() => {
                const pdfs = findPdfsForExam(
                  currentExam.year,
                  currentExam.season === 'June' ? 'June' : currentExam.season === 'December' ? 'December' : 'March',
                  currentExam.setNumber,
                )
                const list = [
                  pdfs.questions && { label: '真题', url: pdfs.questions.url, mb: pdfs.questions.sizeMB },
                  pdfs.analysis && { label: '解析', url: pdfs.analysis.url, mb: pdfs.analysis.sizeMB },
                  pdfs.combined && { label: '真题+答案', url: pdfs.combined.url, mb: pdfs.combined.sizeMB },
                ].filter(Boolean) as { label: string; url: string; mb: number }[]
                if (list.length === 0) return null
                return (
                  <div className="hidden md:flex items-center gap-1">
                    {list.map((p) => (
                      <a
                        key={p.label}
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`${p.label} PDF · ${p.mb}MB · 来自夸克网盘分享`}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs border border-border hover:bg-accent hover:text-accent-foreground transition-colors"
                      >
                        <FileText className="w-3 h-3" />
                        {p.label}
                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                      </a>
                    ))}
                  </div>
                )
              })()}
              <div className="hidden sm:block">
                <Button
                  variant={annotationMode ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setAnnotationMode(!annotationMode)}
                  className="gap-1.5"
                >
                  <Pen className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">{annotationMode ? '退出标注' : '标注'}</span>
                </Button>
              </div>
              <div className="hidden sm:block">
                <NotePanel noteKey={`${currentExam.id}-note`} />
              </div>
              <div className="hidden sm:block">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <div className="flex-1 overflow-hidden">
        <div className="container mx-auto px-3 sm:px-6 lg:px-8 h-full">
          <div className="flex gap-4 lg:gap-6 h-full py-4">
            {/* 桌面端/平板横屏 - Sticky TOC + 进度清单 */}
            <aside className="hidden md:flex flex-col w-48 lg:w-64 shrink-0">
              <div className="sticky top-4 space-y-3" style={{ position: 'sticky', top: '4rem' }}>
                {/* 章节进度 */}
                <Card className="p-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono-tabular mb-2.5 px-1">
                    <BookMarked className="w-3 h-3" />
                    CHAPTER PROGRESS
                  </div>
                  <div className="mb-3 px-1">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground">完成度</span>
                      <span className="font-mono-tabular font-semibold">
                        {completedCount}/{totalSections}
                      </span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
                        style={{ width: `${(completedCount / totalSections) * 100}%` }}
                      />
                    </div>
                  </div>

                  <nav className="space-y-0.5">
                    {sections.map((s) => {
                      const Icon = s.icon
                      const isActive = activeSection === s.key
                      const isDone = completedSections.has(s.key)
                      return (
                        <button
                          key={s.key}
                          onClick={() => setActiveSection(s.key)}
                          className={`toc-item w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-sm transition-colors text-left ${
                            isActive ? 'toc-active' : 'hover:bg-muted'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          )}
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="flex-1 truncate">{s.label}</span>
                          <span className="text-[10px] text-muted-foreground font-mono-tabular">{s.count}</span>
                        </button>
                      )
                    })}
                  </nav>
                </Card>

                {/* 客观题进度 */}
                <Card className="p-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono-tabular mb-2 px-1">
                    <ListChecks className="w-3 h-3" />
                    QUESTIONS
                  </div>
                  <div className="px-1 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">已答</span>
                      <span className="font-mono-tabular font-semibold">
                        {answeredCount} / {totalObjective}
                      </span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all"
                        style={{ width: `${totalObjective > 0 ? (answeredCount / totalObjective) * 100 : 0}%` }}
                      />
                    </div>
                  </div>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button className="w-full mt-3 gap-1.5" size="sm">
                        <Send className="w-3.5 h-3.5" /> 交卷评分
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>确认交卷？</AlertDialogTitle>
                        <AlertDialogDescription>
                          交卷后将进入评分页面。翻译、写作为主观题，需对照参考答案自评。
                          <br /><br />
                          已答客观题: <span className="font-mono-tabular font-semibold">{answeredCount} / {totalObjective}</span>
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
                </Card>
              </div>
            </aside>

            {/* 主答题区 - 可滚动 */}
            <main ref={contentRef} className="flex-1 min-w-0 overflow-y-auto custom-scrollbar pb-24 md:pb-4 pr-1 relative">
              {/* 标注覆盖层 - 开启时可在题目上直接手写 */}
              <AnnotationOverlay
                active={annotationMode}
                noteKey={`${currentExam.id}-${activeSection}-annotation`}
                onClose={() => setAnnotationMode(false)}
              />
              {/* 移动端题型切换条 */}
              <div className="md:hidden -mx-3 sm:-mx-6 px-3 sm:px-6 mb-4 sticky top-0 bg-background/95 backdrop-blur py-2 border-b border-border/60 z-20">
                <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1">
                  {sections.map((s) => {
                    const Icon = s.icon
                    const isActive = activeSection === s.key
                    const isDone = completedSections.has(s.key)
                    return (
                      <button
                        key={s.key}
                        onClick={() => setActiveSection(s.key)}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                          isActive
                            ? 'bg-emerald-500 text-white'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {isDone && <CheckCircle2 className="w-3 h-3" />}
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

              {/* 桌面端/平板底部分页 */}
              <div className="hidden md:flex items-center justify-between mt-8 pt-4 border-t border-border/60">
                <Button
                  variant="outline"
                  onClick={() => {
                    const idx = sections.findIndex((s) => s.key === activeSection)
                    if (idx > 0) setActiveSection(sections[idx - 1].key)
                  }}
                  disabled={sections[0].key === activeSection}
                  className="gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> 上一部分
                </Button>
                <span className="text-sm text-muted-foreground font-mono-tabular">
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
                  下一部分 <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* 移动端底部交卷按钮 + 标注按钮 + 笔记按钮 */}
      <div className="md:hidden shrink-0 bg-background/95 backdrop-blur border-t border-border/60 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex gap-2">
          <Button
            variant={annotationMode ? 'default' : 'outline'}
            size="sm"
            onClick={() => setAnnotationMode(!annotationMode)}
            className="gap-1.5"
          >
            <Pen className="w-4 h-4" />
          </Button>
          <NotePanel noteKey={`${currentExam.id}-note`} />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button className="flex-1 gap-1.5" size="sm">
                <Send className="w-4 h-4" /> 交卷（{answeredCount}/{totalObjective}）
              </Button>
            </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认交卷？</AlertDialogTitle>
              <AlertDialogDescription>
                交卷后将进入评分页面。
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
    </div>
  )
}

// ============================================================
// 听力 Section
// ============================================================
function ListeningSection() {
  const {
    currentExam,
    showTranscript,
    toggleTranscript,
    showQuestionStem,
    toggleQuestionStem,
    showTranslation,
    toggleTranslation,
    showAnswerSentences,
    toggleAnswerSentences,
    startIntensive,
  } = useExamStore()
  if (!currentExam) return null

  return (
    <div className="space-y-5 sm:space-y-6">
      <SectionHeader
        icon={Headphones}
        title="听力理解"
        subtitle="PART I · LISTENING COMPREHENSION"
        description="本部分包含短篇新闻、长对话和短文听力。请佩戴耳机，根据音频内容作答。原文支持逐句时间戳跳转与播放同步高亮。"
      />

      {/* 听力练习工具栏（参照 NanguaEnglish practice 页） */}
      <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl border bg-muted/30">
        <Button
          variant={showQuestionStem ? 'outline' : 'secondary'}
          size="sm"
          onClick={toggleQuestionStem}
          className="gap-1.5"
          title="隐藏题干后纯听音作答，交卷后在解析中查看"
        >
          <EyeOff className="w-4 h-4" />
          {showQuestionStem ? '隐藏题干（纯听音）' : '题干已隐藏'}
        </Button>
        <Button
          variant={showTranslation ? 'default' : 'outline'}
          size="sm"
          onClick={toggleTranslation}
          className="gap-1.5"
          title="显示题干与选项的中文翻译（适合精学模式）"
        >
          <Languages className="w-4 h-4" /> 翻译
        </Button>
        <div className="flex-1" />
        <span className="text-[10px] text-muted-foreground font-mono-tabular hidden sm:block">
          TIP · 原文区可开「答案句」定位每题依据
        </span>
      </div>

      {currentExam.listening.map((passage, idx) => (
        <div key={passage.id} className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-xs font-mono-tabular">
              SECTION {String.fromCharCode(65 + idx)}
            </Badge>
            <h3 className="font-semibold text-sm sm:text-base flex-1 min-w-0 truncate">{passage.title}</h3>
            {passage.paperKey && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  startIntensive(
                    currentExam.category === 'cet4' ? 'cet4' : 'cet6',
                    passage.paperKey!,
                    'full',
                    passage.paperId,
                  )
                }
                className="gap-1 text-emerald-700 dark:text-emerald-400"
                title="逐句精听本段：挖空听写、逐句重听"
              >
                <HeadphonesIcon className="w-4 h-4" /> 转精学
              </Button>
            )}
          </div>

          <AudioPlayer
            passageId={passage.id}
            audioUrl={passage.audioUrl}
            title={passage.title}
            transcript={passage.transcript}
            durationSec={passage.durationSec}
            showTranscript={!!showTranscript[passage.id]}
            onToggleTranscript={() => toggleTranscript(passage.id)}
            vocabulary={passage.vocabulary}
            goodSentences={passage.goodSentences}
            sentences={passage.sentences}
            questions={passage.questions}
            showTranslation={showTranslation}
            showAnswerSentences={showAnswerSentences}
            onToggleTranslation={toggleTranslation}
            onToggleAnswerSentences={toggleAnswerSentences}
          />

          <div className="space-y-3">
            {passage.questions.map((q) =>
              showQuestionStem ? (
                <QuestionCard key={q.id} question={q} passageId={passage.id} />
              ) : (
                <QuestionCard key={q.id} question={{ ...q, stem: '（题干已隐藏 · 纯听音作答）', stemZh: undefined }} passageId={passage.id} />
              ),
            )}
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

  const isKaoyan = currentExam.category === 'kaoyan1' || currentExam.category === 'kaoyan2'
  const passageCount = currentExam.reading.length

  return (
    <div className="space-y-5 sm:space-y-6">
      <SectionHeader
        icon={BookOpen}
        title={isKaoyan ? '阅读理解' : '仔细阅读'}
        subtitle={isKaoyan ? 'PART C · READING COMPREHENSION' : 'SECTION C · READING IN DEPTH'}
        description={isKaoyan
          ? `本部分包含 ${passageCount} 篇阅读文章，每篇 5 道选择题，共 ${passageCount * 5} 题。请阅读文章后作答。`
          : '本部分包含 2 篇阅读文章，每篇 5 道选择题。请阅读文章后作答。'}
      />

      {currentExam.reading.map((passage, idx) => (
        <div key={passage.id} className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs font-mono-tabular">PASSAGE {idx + 1}</Badge>
            <h3 className="font-semibold text-sm sm:text-base">{passage.title}</h3>
          </div>

          {/* 阅读材料 - serif 字体增强阅读体验 */}
          <Card className="p-4 sm:p-6 bg-muted/30 border-l-4 border-l-emerald-500/40">
            <div className="prose-reader font-prose text-sm sm:text-base text-foreground/90">
              {passage.passage.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Card>

          {/* 好词好句分析 */}
          <AnalysisPanel
            vocabulary={passage.vocabulary}
            goodSentences={passage.goodSentences}
            label={`Passage ${idx + 1}`}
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
// 选词填空 Section
// ============================================================
function ClozeSection() {
  const { currentExam } = useExamStore()
  if (!currentExam?.bankedCloze) return null
  const cloze = currentExam.bankedCloze
  const parts = cloze.passage.split(/(\{\{\d+\}\})/g)
  const isKaoyan = currentExam.category === 'kaoyan1' || currentExam.category === 'kaoyan2'

  return (
    <div className="space-y-5 sm:space-y-6">
      <SectionHeader
        icon={Type}
        title={isKaoyan ? '英语知识运用' : '选词填空'}
        subtitle={isKaoyan ? 'PART A · USE OF ENGLISH' : 'SECTION A · BANKED CLOZE'}
        description={isKaoyan
          ? `本部分为完形填空，共 ${cloze.questions.length} 题，每题 0.5 分。阅读文章，从每题所给的 4 个选项中选出最佳答案。`
          : '从下列词汇中选择最合适的填入文中空白处。每个词只能使用一次。'}
      />

      {isKaoyan ? (
        // 考研英语完形填空：每题独立 4 选项，先显示文章再显示题目
        <>
          <Card className="p-4 sm:p-6 bg-muted/30 border-l-4 border-l-amber-500/40">
            <div className="prose-reader font-prose text-sm sm:text-base text-foreground/90">
              {cloze.passage.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Card>
          <div className="space-y-3">
            {cloze.questions.map((q) => (
              <QuestionCard key={q.id} question={q} />
            ))}
          </div>
        </>
      ) : (
        // 四级选词填空：词库 + 文中填空
        <>
          <Card className="p-4 bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900">
            <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-2 font-mono-tabular">
              WORD BANK · 词库
            </div>
            <div className="flex flex-wrap gap-2">
              {cloze.wordBank.map((w, i) => (
                <Badge key={i} variant="outline" className="text-sm py-1 px-2.5 bg-background font-mono-tabular">
                  <span className="text-xs text-muted-foreground mr-1">{String.fromCharCode(65 + i)}.</span>
                  {w}
                </Badge>
              ))}
            </div>
          </Card>

          <Card className="p-4 sm:p-6">
            <div className="font-prose text-sm sm:text-base leading-loose prose-reader">
              {parts.map((part, i) => {
                const match = part.match(/\{\{(\d+)\}\}/)
                if (match) {
                  const blankNum = parseInt(match[1])
                  const q = cloze.questions[blankNum - 1]
                  return (
                    <span key={i} className="inline-block mx-1 align-middle">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border-2 border-dashed border-amber-400 bg-amber-50 dark:bg-amber-950/30">
                        <span className="text-xs text-amber-700 dark:text-amber-400 font-mono-tabular font-semibold">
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

          <div className="space-y-3">
            {cloze.questions.map((q) => (
              <QuestionCard key={q.id} question={q} />
            ))}
          </div>
        </>
      )}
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
      className="bg-transparent border-0 outline-none text-xs font-mono-tabular font-semibold cursor-pointer min-w-[60px]"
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
  const isKaoyan = currentExam.category === 'kaoyan1' || currentExam.category === 'kaoyan2'

  return (
    <div className="space-y-5 sm:space-y-6">
      <SectionHeader
        icon={ListChecks}
        title={isKaoyan ? '阅读新题型' : '长篇阅读'}
        subtitle={isKaoyan ? 'PART B · NEW TYPE READING' : 'SECTION B · MATCHING'}
        description={isKaoyan
          ? `本部分为阅读新题型（排序/匹配/小标题），共 ${matching.questions.length} 题，每题 2 分。根据文章内容，从给定选项中选择最佳答案填入空白处。`
          : '阅读以下长篇文章，将题目中的句子与对应段落（A-H）匹配。每个段落可能对应多个句子，也可能不对应任何句子。'}
      />

      <Card className="p-3 bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-muted-foreground font-mono-tabular">PARAGRAPHS:</span>
          {matching.paragraphLabels.map((l) => (
            <Badge key={l} variant="outline" className="text-[10px] font-mono-tabular">{l}</Badge>
          ))}
        </div>
      </Card>

      <Card className="p-4 sm:p-6">
        <div className="space-y-3 font-prose text-sm sm:text-base leading-relaxed prose-reader">
          {matching.passage.split('\n\n').map((para, i) => (
            <p key={i} className="leading-relaxed">
              {para}
            </p>
          ))}
        </div>
      </Card>

      <div className="space-y-3">
        <div className="text-sm font-semibold text-muted-foreground font-mono-tabular">
          STATEMENTS · 题目（匹配对应段落）
        </div>
        {matching.questions.map((q) => (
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
        <div className="shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs sm:text-sm font-bold font-mono-tabular bg-muted">
          {question.number}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-prose text-sm leading-relaxed mb-3">{question.stem}</p>
          <div className="flex flex-wrap gap-1.5">
            {question.options.map((opt: any) => (
              <button
                key={opt.key}
                onClick={() => answerQuestion(question.id, opt.key)}
                className={`w-9 h-9 rounded-md border-2 text-sm font-mono-tabular font-semibold transition-all ${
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
    <div className="space-y-5 sm:space-y-6">
      <SectionHeader
        icon={Languages}
        title="翻译"
        subtitle="PART IV · TRANSLATION"
        description="请将下面的中文段落翻译成英语。建议字数 130-160 词。"
      />

      <Card className="p-4 sm:p-6 bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900 border-l-4 border-l-rose-400/60">
        <div className="text-xs font-semibold text-rose-700 dark:text-rose-400 mb-2 font-mono-tabular">
          SOURCE TEXT · 请翻译以下内容
        </div>
        <p className="font-prose text-base sm:text-lg leading-relaxed">{t.sourceText}</p>
      </Card>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium">你的翻译</label>
          <span className="text-xs text-muted-foreground font-mono-tabular">
            {translationAnswer.split(/\s+/).filter(Boolean).length} words
          </span>
        </div>
        <textarea
          value={translationAnswer}
          onChange={(e) => setTranslationAnswer(e.target.value)}
          placeholder="在此输入你的英文翻译..."
          className="w-full min-h-[200px] sm:min-h-[260px] p-4 rounded-lg border bg-background text-sm font-prose leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
    <div className="space-y-5 sm:space-y-6">
      <SectionHeader
        icon={PenLine}
        title="写作"
        subtitle="PART V · WRITING"
        description={`请根据以下要求撰写英语作文，字数要求 ${w.wordLimit} 词以内。`}
      />

      <Card className="p-4 sm:p-6 bg-violet-50/40 dark:bg-violet-950/20 border-violet-200 dark:border-violet-900 border-l-4 border-l-violet-400/60">
        <div className="text-xs font-semibold text-violet-700 dark:text-violet-400 mb-2 font-mono-tabular">
          PROMPT · 题目要求
        </div>
        <p className="font-prose text-sm sm:text-base leading-relaxed mb-3">{w.prompt}</p>
        {w.outline && (
          <div className="mt-3 pt-3 border-t border-violet-200 dark:border-violet-800">
            <div className="text-xs text-muted-foreground mb-1 font-mono-tabular">OUTLINE · 写作提纲</div>
            <p className="text-sm font-prose whitespace-pre-line leading-relaxed">{w.outline}</p>
          </div>
        )}
      </Card>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium">你的作文</label>
          <span className={`text-xs font-mono-tabular ${writingAnswer.split(/\s+/).filter(Boolean).length > w.wordLimit ? 'text-red-600 font-semibold' : 'text-muted-foreground'}`}>
            {writingAnswer.split(/\s+/).filter(Boolean).length} / {w.wordLimit} words
          </span>
        </div>
        <textarea
          value={writingAnswer}
          onChange={(e) => setWritingAnswer(e.target.value)}
          placeholder="在此输入你的英文作文..."
          className="w-full min-h-[260px] sm:min-h-[320px] p-4 rounded-lg border bg-background text-sm font-prose leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
    <Card className="p-4 sm:p-5 bg-gradient-to-br from-emerald-50/40 to-teal-50/30 dark:from-emerald-950/20 dark:to-teal-950/20 border-emerald-200/60 dark:border-emerald-900/60 border-l-4 border-l-emerald-500">
      <div className="flex items-start gap-3">
        <div className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-sm">
          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold">{title}</h2>
          <p className="text-[10px] sm:text-xs text-muted-foreground font-mono-tabular tracking-wider mt-0.5">{subtitle}</p>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2 font-prose leading-relaxed">{description}</p>
        </div>
      </div>
    </Card>
  )
}
