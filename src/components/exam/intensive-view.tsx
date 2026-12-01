'use client'

// 逐句精听（参照 NanguaEnglish intensive 模块完整实现）
// - 素材库：四级/六级切换、考点精听/逐句精听模式、题型筛选、练过徽章
// - 练习：基础/进阶挖空密度、字母键盘、提示/答案、上一空/上句/下句/下一空、
//         选句面板、重听、播放速度、显示中文

import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { useExamStore } from '@/lib/store'
import { listIntensiveSets, loadIntensivePapers, type IntensiveSetInfo } from '@/lib/nangua-integration'
import type { IntensivePaper, TranscriptSentence } from '@/lib/types'
import { getAllIntensiveProgress, recordIntensiveAttempt, updateIntensiveProgress, type IntensiveProgress } from '@/lib/intensive-progress'
import { tickStudyActivity } from '@/lib/study-tracker'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/theme-toggle'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  ArrowLeft,
  Headphones,
  CheckCircle2,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Keyboard,
  Lightbulb,
  Eye,
  Volume2,
  ChevronDown,
  Grid3x3,
  Trophy,
  Clock,
  Loader2,
  Search,
  RefreshCw,
} from 'lucide-react'

const CATEGORY_LABELS: Record<string, string> = {
  news: '新闻报道',
  conversation: '长对话',
  passage: '短文理解',
  lecture: '讲座',
}

// ============================================================
// 素材库列表
// ============================================================

export function IntensiveLibraryView() {
  const goHome = useExamStore((s) => s.goHome)
  const intensiveExam = useExamStore((s) => s.intensiveExam)
  const intensiveMode = useExamStore((s) => s.intensiveMode)
  const setIntensiveMode = useExamStore((s) => s.setIntensiveMode)
  const goIntensiveLibrary = useExamStore((s) => s.goIntensiveLibrary)
  const startIntensive = useExamStore((s) => s.startIntensive)

  const [sets, setSets] = useState<IntensiveSetInfo[] | null>(null)
  const [category, setCategory] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [paperDetails, setPaperDetails] = useState<Record<string, IntensivePaper[]>>({})
  const [progressMap, setProgressMap] = useState<Record<string, IntensiveProgress>>({})

  useEffect(() => {
    setProgressMap(getAllIntensiveProgress())
    listIntensiveSets().then((s) => setSets(s))
  }, [])

  // 展开某套题时按需加载 papers 详情（按与练习页一致的顺序排序）
  const expandSet = useCallback(async (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))
    if (!paperDetails[key]) {
      const m = key.match(/^(cet[46])-(\d{4})-(June|December)-s([123])$/)
      if (!m) return
      const papers = await loadIntensivePapers(m[1] as 'cet4' | 'cet6', Number(m[2]), m[3] as 'June' | 'December', Number(m[4]) as 1 | 2 | 3)
      const sorted = sortPapers(papers)
      setPaperDetails((prev) => ({ ...prev, [key]: sorted }))
    }
  }, [paperDetails])

  const filteredSets = useMemo(() => {
    if (!sets) return []
    return sets
      .filter((s) => s.exam === intensiveExam)
      .filter((s) => category === 'all' || s.categories.includes(category))
      .filter((s) => {
        if (!search.trim()) return true
        const q = search.trim().toLowerCase()
        return (
          s.key.toLowerCase().includes(q) ||
          `${s.year}年${s.season === 'June' ? '6' : '12'}月`.includes(search.trim())
        )
      })
      .sort((a, b) => b.year - a.year || (a.season === b.season ? 0 : a.season === 'June' ? -1 : 1) || a.set - b.set)
  }, [sets, intensiveExam, category, search])

  const categories = useMemo(() => {
    const set = new Set<string>()
    filteredSets.forEach((s) => s.categories.forEach((c) => set.add(c)))
    return Array.from(set)
  }, [filteredSets])

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* 顶栏 */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={goHome} className="gap-1">
            <ArrowLeft className="w-4 h-4" /> 首页
          </Button>
          <h1 className="text-sm sm:text-base font-semibold truncate flex-1 text-center font-mono-tabular">
            逐句精听 · {intensiveExam === 'cet4' ? '四级真题库' : '六级真题库'}
          </h1>
          <ThemeToggle />
        </div>
      </header>

      <div className="flex-1 py-6">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl space-y-4">
          {/* 模式切换 */}
          <Card className="p-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
              <div className="flex rounded-xl bg-muted p-1 flex-1">
                <button
                  onClick={() => setIntensiveMode('keypoint')}
                  className={`flex-1 min-h-10 rounded-lg text-sm font-semibold transition-all ${
                    intensiveMode === 'keypoint' ? 'bg-background shadow text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground'
                  }`}
                >
                  考点精听
                </button>
                <button
                  onClick={() => setIntensiveMode('full')}
                  className={`flex-1 min-h-10 rounded-lg text-sm font-semibold transition-all ${
                    intensiveMode === 'full' ? 'bg-background shadow text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground'
                  }`}
                >
                  逐句精听
                </button>
              </div>
              <p className="text-xs text-muted-foreground font-prose">
                {intensiveMode === 'keypoint' ? '只练每道题的答案依据句，直击考点' : '全文逐句挖空听写，可暂停、拖动、重听'}
              </p>
            </div>
          </Card>

          {/* 四级/六级 + 搜索 */}
          <div className="flex gap-2 items-center">
            <div className="flex rounded-lg border overflow-hidden">
              {(['cet4', 'cet6'] as const).map((e) => (
                <button
                  key={e}
                  onClick={() => goIntensiveLibrary(e)}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${
                    intensiveExam === e ? 'bg-emerald-600 text-white' : 'hover:bg-muted'
                  }`}
                >
                  {e === 'cet4' ? '四级' : '六级'}
                </button>
              ))}
            </div>
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索年份，如 2026"
                className="w-full h-10 pl-9 pr-3 rounded-lg border bg-background text-sm outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
          </div>

          {/* 题型筛选 */}
          {categories.length > 1 && (
            <div className="flex gap-1.5 flex-wrap">
              <button
                onClick={() => setCategory('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  category === 'all' ? 'bg-emerald-600 text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                全部题型
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    category === c ? 'bg-emerald-600 text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {CATEGORY_LABELS[c] || c}
                </button>
              ))}
            </div>
          )}

          {/* 套题列表 */}
          {!sets && (
            <div className="py-16 flex flex-col items-center gap-3 text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
              <p className="text-sm font-mono-tabular">正在加载真题库...</p>
            </div>
          )}
          {sets && filteredSets.length === 0 && (
            <div className="py-16 text-center text-muted-foreground text-sm">
              没有找到匹配的素材
            </div>
          )}

          <div className="space-y-2">
            {filteredSets.map((s) => {
              const papers = paperDetails[s.key]
              const isExpanded = !!expanded[s.key]
              return (
                <Card key={s.key} className="overflow-hidden">
                  <button
                    onClick={() => expandSet(s.key)}
                    className="w-full flex items-center gap-3 p-4 text-left hover:bg-muted/40 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                      <Headphones className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm sm:text-base">
                        {s.year} 年 {s.season === 'June' ? '6' : '12'} 月 · 第 {s.set} 套
                      </div>
                      <div className="text-xs text-muted-foreground font-mono-tabular">
                        {s.categories.map((c) => CATEGORY_LABELS[c] || c).join(' · ')}
                      </div>
                    </div>
                    {isExpanded && papers ? (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="border-t border-border/60">
                      {!papers ? (
                        <div className="py-8 flex justify-center">
                          <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                        </div>
                      ) : (
                        <div className="divide-y divide-border/40">
                          {papers.map((p) => {
                            const prog = progressMap[p.paperId]
                            return (
                              <button
                                key={p.paperId}
                                onClick={() => startIntensive(s.exam, s.key, intensiveMode, p.paperId)}
                                className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-colors group"
                              >
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-medium">
                                      {CATEGORY_LABELS[p.category] || p.categoryName}
                                    </span>
                                    {prog && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold border border-emerald-200 dark:border-emerald-800">
                                        {prog.completed ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                        练过 {prog.bestAccuracy}%
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-muted-foreground font-mono-tabular mt-0.5">
                                    {Math.round(p.duration / 60)} 分钟 · {p.sentences.length} 句 · {p.questions.length} 题
                                  </div>
                                </div>
                                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// 逐句精听练习
// ============================================================

/** 题型展示顺序：与考试卷面一致 */
function sortPapers(papers: IntensivePaper[]): IntensivePaper[] {
  const order = { news: 0, conversation: 1, passage: 2, lecture: 3 }
  return [...papers].sort((a, b) => order[a.category] - order[b.category])
}

/** 判断是否为标记句（Directions / Section / Passage One 等非正文句） */
function isMarkerSentence(en: string): boolean {
  return /^(Directions|Questions|Section [A-D]|Passage (One|Two|Three)|Conversation (One|Two)|Recording (One|Two|Three))\b/i.test(en.trim())
}

/** 从句子中选出要挖空的单词索引：实义词、长度 >= 4、跳过数字和专名缩写 */
function pickBlankIndices(en: string, density: 'basic' | 'advanced'): number[] {
  const speaker = en.replace(/^([MW]):\s*/, '')
  const tokens = speaker.split(/\s+/)
  const candidates: number[] = []
  tokens.forEach((t, i) => {
    const clean = t.replace(/[^A-Za-z'’-]/g, '')
    if (clean.length < 4 && !(clean.length === 3 && /^[A-Z]/.test(clean))) return
    if (!/[a-zA-Z]/.test(clean)) return
    candidates.push(i)
  })
  // 进阶：约 40% 实义词挖空；基础：约 18%
  const ratio = density === 'advanced' ? 0.4 : 0.18
  // 均匀间隔选取
  const count = Math.max(density === 'advanced' ? 2 : 1, Math.round(candidates.length * ratio))
  const picked: number[] = []
  if (candidates.length === 0) return picked
  const step = candidates.length / count
  for (let i = 0; i < count; i++) {
    picked.push(candidates[Math.min(candidates.length - 1, Math.floor(i * step))])
  }
  return Array.from(new Set(picked)).sort((a, b) => a - b)
}

interface BlankState {
  word: string      // 正确单词（去掉标点）
  display: string   // 原始 token（含标点）
  input: string
  revealed: boolean // 已按「答案」
}

function buildBlanks(sentence: TranscriptSentence, density: 'basic' | 'advanced'): BlankState[] {
  const text = sentence.en.replace(/^([MW]):\s*/, '')
  const tokens = text.split(/\s+/)
  const indices = pickBlankIndices(text, density)
  return indices.map((i) => {
    const display = tokens[i]
    const word = display.replace(/[^A-Za-z'’-]/g, '')
    return { word, display, input: '', revealed: false }
  })
}

export function IntensiveView() {
  const goHome = useExamStore((s) => s.goHome)
  const goIntensiveLibrary = useExamStore((s) => s.goIntensiveLibrary)
  const intensiveExam = useExamStore((s) => s.intensiveExam)
  const intensivePaperKey = useExamStore((s) => s.intensivePaperKey)
  const intensivePaperId = useExamStore((s) => s.intensivePaperId)
  const intensiveMode = useExamStore((s) => s.intensiveMode)

  const [papers, setPapers] = useState<IntensivePaper[] | null>(null)
  const [paperIdx, setPaperIdx] = useState(0)
  const [sentenceIdx, setSentenceIdx] = useState(0)
  const [density, setDensity] = useState<'basic' | 'advanced'>('basic')
  const [blanks, setBlanks] = useState<BlankState[]>([])
  const [activeBlank, setActiveBlank] = useState(0)
  const [showChinese, setShowChinese] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [showKeyboard, setShowKeyboard] = useState(true)
  const [showPicker, setShowPicker] = useState(false)
  const [finished, setFinished] = useState(false)
  const [showIntro, setShowIntro] = useState(true)
  const [attemptStats, setAttemptStats] = useState<{ total: number; correct: number } | null>(null)

  // 会话内累计正确率（跨句累计，供练过徽章实时更新）
  const sessionStatsRef = useRef({ total: 0, correct: 0, recorded: false, paperId: '' })

  const audioRef = useRef<HTMLAudioElement>(null)
  const paper = papers?.[paperIdx]

  // 练习句：keypoint 模式只取答案句，full 模式取全部正文句
  const practiceSentences = useMemo(() => {
    if (!paper) return []
    if (intensiveMode === 'full') {
      return paper.sentences
        .map((s, i) => ({ ...s, idx: i }))
        .filter((s) => !isMarkerSentence(s.en))
    }
    // keypoint：答案句 + 题目句
    const answerIdx = new Set<number>()
    paper.questions.forEach((q) => {
      q.answerSentenceIndices?.forEach((i) => answerIdx.add(i))
      if (q.audioStart !== undefined) {
        paper.sentences.forEach((s, i) => {
          if (s.start !== undefined && Math.abs(s.start - q.audioStart!) < 0.5) answerIdx.add(i)
        })
      }
    })
    return paper.sentences
      .map((s, i) => ({ ...s, idx: i }))
      .filter((s) => answerIdx.has(s.idx) && !isMarkerSentence(s.en))
  }, [paper, intensiveMode])

  const current = practiceSentences[sentenceIdx]

  // 加载素材
  useEffect(() => {
    if (!intensivePaperKey) return
    const m = intensivePaperKey.match(/^(cet[46])-(\d{4})-(June|December)-s([123])$/)
    if (!m) return
    let cancelled = false
    loadIntensivePapers(
      m[1] as 'cet4' | 'cet6',
      Number(m[2]),
      m[3] as 'June' | 'December',
      Number(m[4]) as 1 | 2 | 3,
    ).then((ps) => {
      if (cancelled) return
      const sorted = sortPapers(ps)
      // 若指定了大题 paperId，从该大题开始
      const startIdx = intensivePaperId
        ? Math.max(0, sorted.findIndex((p) => p.paperId === intensivePaperId))
        : 0
      setPapers(sorted)
      setPaperIdx(startIdx)
      setSentenceIdx(0)
      setFinished(false)
      setAttemptStats(null)
    })
    return () => {
      cancelled = true
    }
  }, [intensivePaperKey, intensivePaperId])

  // 句子变化 → 重建挖空
  useEffect(() => {
    if (!current) return
    setBlanks(buildBlanks(current, density))
    setActiveBlank(0)
  }, [current, density])

  // 播放当前句（自动在句尾停止）
  const playCurrentSentence = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !current) return
    tickStudyActivity()
    audio.playbackRate = speed
    if (current.start !== undefined) {
      audio.currentTime = current.start
      audio.play().catch(() => {})
    }
  }, [current, speed])

  // 句尾自动停止
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !current) return
    const onTimeUpdate = () => {
      if (current.end !== undefined && audio.currentTime >= current.end - 0.05 && !audio.paused) {
        audio.pause()
      }
    }
    audio.addEventListener('timeupdate', onTimeUpdate)
    return () => audio.removeEventListener('timeupdate', onTimeUpdate)
  }, [current])

  // 句子就绪后自动播放
  useEffect(() => {
    if (!current || showIntro) return
    const t = setTimeout(() => playCurrentSentence(), 250)
    return () => clearTimeout(t)
  }, [current, showIntro, playCurrentSentence])

  // 切换素材 / 重刷时回到引导页
  useEffect(() => {
    setShowIntro(true)
  }, [intensivePaperKey, intensiveMode])

  if (!intensivePaperKey) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-sm text-muted-foreground">未选择精听素材</p>
        <Button onClick={goHome}>返回首页</Button>
      </div>
    )
  }

  if (!papers || !paper) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <div className="w-12 h-12 rounded-full border-4 border-emerald-500/30 border-t-emerald-500 animate-spin" />
        <p className="text-sm text-muted-foreground font-mono-tabular">正在加载精听素材...</p>
      </div>
    )
  }

  const filledCount = blanks.filter((b) => b.revealed || b.input.toLowerCase() === b.word.toLowerCase()).length
  const allFilled = blanks.length > 0 && filledCount === blanks.length
  const isBlankCorrect = (b: BlankState) =>
    b.input.toLowerCase() === b.word.toLowerCase() || b.revealed

  // 字母键盘输入
  const typeLetter = (letter: string) => {
    tickStudyActivity()
    setBlanks((prev) => {
      const next = [...prev]
      const b = next[activeBlank]
      if (b && !isBlankCorrect(b)) {
        next[activeBlank] = { ...b, input: (b.input + letter).slice(0, b.word.length + 2) }
      }
      return next
    })
  }
  const backspace = () => {
    setBlanks((prev) => {
      const next = [...prev]
      const b = next[activeBlank]
      if (b && !isBlankCorrect(b)) {
        next[activeBlank] = { ...b, input: b.input.slice(0, -1) }
      }
      return next
    })
  }

  // 提示：填出首字母
  const hintCurrent = () => {
    setBlanks((prev) => {
      const next = [...prev]
      const b = next[activeBlank]
      if (b && !isBlankCorrect(b)) {
        next[activeBlank] = { ...b, input: b.word.slice(0, Math.max(1, Math.min(b.input.length + 1, b.word.length - 1))) }
      }
      return next
    })
  }

  // 答案：直接揭示
  const revealCurrent = () => {
    setBlanks((prev) => {
      const next = [...prev]
      const b = next[activeBlank]
      if (b) next[activeBlank] = { ...b, input: b.word, revealed: true }
      return next
    })
  }

  // 找到下一个未完成空
  const gotoNextBlank = () => {
    for (let i = 1; i <= blanks.length; i++) {
      const j = (activeBlank + i) % blanks.length
      if (!isBlankCorrect(blanks[j])) {
        setActiveBlank(j)
        return
      }
    }
    // 全部填完 → 标记完成
    setActiveBlank((activeBlank + 1) % Math.max(1, blanks.length))
  }
  const gotoPrevBlank = () => {
    for (let i = 1; i <= blanks.length; i++) {
      const j = (activeBlank - i + blanks.length) % blanks.length
      if (!isBlankCorrect(blanks[j])) {
        setActiveBlank(j)
        return
      }
    }
    setActiveBlank((activeBlank - 1 + blanks.length) % Math.max(1, blanks.length))
  }

  /** 把当前句的填空结果计入会话累计，并同步本地进度（练过徽章实时可见） */
  const accumulateSessionStats = () => {
    if (blanks.length === 0 || !paper) return
    const correct = blanks.filter(isBlankCorrect).length
    const s = sessionStatsRef.current
    if (s.paperId !== paper.paperId) {
      s.paperId = paper.paperId
      s.total = 0
      s.correct = 0
      s.recorded = false
    }
    s.total += blanks.length
    s.correct += correct
    const acc = s.total > 0 ? (s.correct / s.total) * 100 : 100
    if (!s.recorded) {
      recordIntensiveAttempt(paper.paperId, acc, false)
      s.recorded = true
    } else {
      updateIntensiveProgress(paper.paperId, acc, false)
    }
  }

  const gotoSentence = (i: number) => {
    if (i < 0 || i >= practiceSentences.length) return
    // 离开当前句前，若已全部填空则计入会话成绩
    accumulateSessionStats()
    setSentenceIdx(i)
    setShowPicker(false)
    setFinished(false)
  }

  const nextSentence = () => {
    // 离开当前句前计入会话成绩
    accumulateSessionStats()
    if (sentenceIdx >= practiceSentences.length - 1) {
      // 最后一句 → 完成本段
      setFinished(true)
      // 记录成绩
      const total = blanks.length
      const correct = blanks.filter(isBlankCorrect).length
      setAttemptStats({ total, correct })
      recordIntensiveAttempt(paper.paperId, total > 0 ? (correct / total) * 100 : 100, true)
      return
    }
    gotoSentence(sentenceIdx + 1)
  }

  const totalBlanks = blanks.length
  const correctBlanks = blanks.filter(isBlankCorrect).length
  const accuracy = totalBlanks > 0 ? Math.round((correctBlanks / totalBlanks) * 100) : 100

  // 渲染句子：挖空处显示输入框
  const renderSentenceText = () => {
    const text = (current?.en || '').replace(/^([MW]):\s*/, '')
    const tokens = text.split(/\s+/)
    const blankTokenIdx = new Set<number>()
    // 重建 blank 对应 token 位置：与 buildBlanks 一致的选择逻辑
    const indices = pickBlankIndices(text, density)
    indices.forEach((i) => blankTokenIdx.add(i))

    let blankNo = 0
    return tokens.map((tok, i) => {
      if (!blankTokenIdx.has(i)) {
        return <span key={i}>{tok} </span>
      }
      const b = blanks[blankNo]
      const bIdx = blankNo
      blankNo++
      if (!b) return <span key={i}>{tok} </span>
      const done = isBlankCorrect(b)
      const active = activeBlank === bIdx
      return (
        <button
          key={i}
          type="button"
          onClick={() => setActiveBlank(bIdx)}
          className={`inline-flex items-center justify-center min-w-[4.5rem] h-8 px-1.5 mx-0.5 rounded-md border-2 text-sm font-mono-tabular align-baseline transition-all ${
            done
              ? b.revealed
                ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400'
                : 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400'
              : active
                ? 'border-emerald-600 bg-background shadow-sm ring-2 ring-emerald-500/20'
                : 'border-dashed border-muted-foreground/50 bg-muted/40 hover:border-emerald-400'
          }`}
          title={done ? b.word : `第 ${bIdx + 1} 空 · ${b.word.length} 个字母`}
        >
          {done ? b.word : b.input || <span className="text-muted-foreground/60 text-xs">{b.word.length}字母</span>}
          {!done && b.input && <span className={`ml-1 text-[10px] ${b.input.toLowerCase() === b.word.toLowerCase() ? 'text-emerald-500' : 'text-red-400'}`}>↵</span>}
        </button>
      )
    })
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <audio ref={audioRef} src={paper.audioUrl} preload="auto" />

      {/* 顶栏 */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center gap-2 sm:gap-3">
          <Button variant="ghost" size="sm" onClick={() => goIntensiveLibrary()} className="gap-1 shrink-0">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">素材列表</span>
          </Button>
          <div className="flex-1 min-w-0 text-center">
            <h1 className="text-xs sm:text-sm font-semibold truncate">
              {intensiveMode === 'keypoint' ? '考点精听' : '逐句精听'} · {paper.year} 年 {paper.season === 'June' ? '6' : '12'} 月 第 {paper.set} 套
            </h1>
            <p className="text-[10px] text-muted-foreground font-mono-tabular hidden sm:block">
              {CATEGORY_LABELS[paper.category]} · 第 {sentenceIdx + 1} / {practiceSentences.length} 句
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSentenceIdx(0)
                setBlanks(practiceSentences[0] ? buildBlanks(practiceSentences[0], density) : [])
                setFinished(false)
                setAttemptStats(null)
                setShowIntro(true)
              }}
              className="gap-1"
              title="从头重刷本段"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">重刷</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* 工具栏：级别 / 显示中文 / 速度 */}
      <div className="border-b border-border/60 bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border overflow-hidden">
            {(['basic', 'advanced'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDensity(d)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                  density === d ? 'bg-emerald-600 text-white' : 'hover:bg-muted'
                }`}
              >
                {d === 'basic' ? '基础' : '进阶'}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showChinese}
              onChange={(e) => setShowChinese(e.target.checked)}
              className="accent-emerald-600"
            />
            显示中文
          </label>
          <select
            value={speed}
            onChange={(e) => {
              const v = Number(e.target.value)
              setSpeed(v)
              if (audioRef.current) audioRef.current.playbackRate = v
            }}
            className="h-8 px-2 rounded-lg border bg-background text-xs"
            aria-label="播放速度"
          >
            {[0.75, 1, 1.25, 1.5].map((v) => (
              <option key={v} value={v}>{v}×</option>
            ))}
          </select>
          <div className="flex-1" />
          <span className="text-xs text-muted-foreground font-mono-tabular">
            已填 {filledCount}/{blanks.length} 空 · 正确率 {accuracy}%
          </span>
        </div>
      </div>

      {/* 句卡区 */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-3xl">
          {showIntro ? (
            <Card className="p-8 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <Headphones className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold">
                {intensiveMode === 'keypoint' ? '考点精听' : '逐句精听'} · {CATEGORY_LABELS[paper.category]}
              </h2>
              <p className="text-sm text-muted-foreground font-prose leading-relaxed max-w-md mx-auto">
                共 {practiceSentences.length} 句。听音频，用键盘把挖空的单词补全；
                提示可看首字母，答案可直接揭示；「选句」可跳转任意句子。
              </p>
              <Button onClick={() => setShowIntro(false)} size="lg" className="gap-2">
                <Volume2 className="w-4 h-4" /> 开始精听
              </Button>
            </Card>
          ) : finished ? (
            <Card className="p-8 text-center space-y-5">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold">本段精听完成</h2>
              {attemptStats && (
                <div className="text-sm text-muted-foreground font-mono-tabular">
                  本句填写：{attemptStats.correct} / {attemptStats.total} 正确
                  <span className="mx-2">·</span>
                  正确率 {attemptStats.total > 0 ? Math.round((attemptStats.correct / attemptStats.total) * 100) : 100}%
                </div>
              )}
              <div className="flex flex-wrap gap-2 justify-center">
                <Button variant="outline" onClick={() => playCurrentSentence()} className="gap-1.5">
                  <Volume2 className="w-4 h-4" /> 重听本句
                </Button>
                <Button variant="outline" onClick={() => setShowPicker(true)} className="gap-1.5">
                  <Grid3x3 className="w-4 h-4" /> 选句
                </Button>
                <Button
                  onClick={() => {
                    if (paperIdx < papers.length - 1) {
                      setPaperIdx(paperIdx + 1)
                      setSentenceIdx(0)
                      setFinished(false)
                      setShowIntro(true)
                      setAttemptStats(null)
                    } else {
                      goIntensiveLibrary()
                    }
                  }}
                  className="gap-1.5"
                >
                  {paperIdx < papers.length - 1 ? <>下一段 <ChevronRight className="w-4 h-4" /></> : <>返回素材库 <ChevronRight className="w-4 h-4" /></>}
                </Button>
              </div>
            </Card>
          ) : current ? (
            <Card className="p-6 sm:p-8">
              {/* 句子序号 */}
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="outline" className="font-mono-tabular">
                  句 {sentenceIdx + 1} / {practiceSentences.length}
                </Badge>
                {current.start !== undefined && (
                  <span className="text-[10px] text-muted-foreground font-mono-tabular">
                    @ {Math.floor(current.start / 60)}:{String(Math.floor(current.start % 60)).padStart(2, '0')}
                  </span>
                )}
                <div className="flex-1" />
                <Button variant="ghost" size="sm" onClick={playCurrentSentence} className="gap-1 text-emerald-700 dark:text-emerald-400">
                  <Volume2 className="w-4 h-4" /> 重听
                </Button>
              </div>

              {/* 句子挖空文本 */}
              <div className="text-lg sm:text-xl leading-[2.6rem] font-prose mb-4">
                {renderSentenceText()}
              </div>

              {/* 中文翻译 */}
              {showChinese && current.cn && (
                <p className="text-sm text-muted-foreground font-prose border-l-4 border-emerald-300 pl-3 py-1 mb-4">
                  {current.cn}
                </p>
              )}

              {/* 完成提示 */}
              {allFilled && (
                <div className="mb-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-sm text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  本句 {blanks.length} 空已全部补全 · 正确 {correctBlanks} 空
                  <div className="flex-1" />
                  <Button size="sm" onClick={nextSentence} className="gap-1">
                    下一句 <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </Card>
          ) : (
            <div className="py-16 text-center text-muted-foreground text-sm">本套素材无可练习的句子</div>
          )}
        </div>
      </div>

      {/* 底部键盘 dock */}
      {!showIntro && !finished && current && (
        <div className="sticky bottom-0 border-t border-border/60 bg-background/95 backdrop-blur-md pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <div className="container mx-auto px-3 sm:px-6 lg:px-8 max-w-3xl py-2 space-y-2">
            {/* dock 工具栏 */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <Button
                variant={blanks[activeBlank]?.revealed ? 'secondary' : 'outline'}
                size="sm"
                onClick={hintCurrent}
                disabled={isBlankCorrect(blanks[activeBlank])}
                className="gap-1"
              >
                <Lightbulb className="w-3.5 h-3.5" /> 提示
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={revealCurrent}
                disabled={isBlankCorrect(blanks[activeBlank])}
                className="gap-1"
              >
                <Eye className="w-3.5 h-3.5" /> 答案
              </Button>
              <Button variant="outline" size="sm" onClick={playCurrentSentence} className="gap-1">
                <Volume2 className="w-3.5 h-3.5" /> 重听
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setShowPicker(true)} className="gap-1">
                <Grid3x3 className="w-3.5 h-3.5" /> 选句
              </Button>
              <div className="flex-1" />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowKeyboard(!showKeyboard)}
                className="gap-1"
              >
                <Keyboard className="w-3.5 h-3.5" /> {showKeyboard ? '收起' : '键盘'}
              </Button>
            </div>

            {/* 字母键盘 */}
            {showKeyboard && (
              <div className="space-y-1">
                {['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((row, ri) => (
                  <div key={ri} className="flex justify-center gap-1">
                    {ri === 2 && (
                      <button
                        onClick={() => {
                          // 上一空
                          gotoPrevBlank()
                        }}
                        className="px-2.5 h-10 rounded-lg bg-muted hover:bg-muted/70 text-xs font-semibold shrink-0"
                      >
                        上一空
                      </button>
                    )}
                    {row.split('').map((letter) => (
                      <button
                        key={letter}
                        onClick={() => typeLetter(letter)}
                        className="w-[7.5%] min-w-8 h-10 rounded-lg border bg-background hover:bg-accent hover:text-accent-foreground text-sm font-mono-tabular font-semibold transition-colors"
                      >
                        {letter}
                      </button>
                    ))}
                    {ri === 2 && (
                      <button
                        onClick={backspace}
                        className="px-2.5 h-10 rounded-lg bg-muted hover:bg-muted/70 text-xs font-semibold shrink-0"
                      >
                        删除
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 底部导航 */}
            <div className="flex gap-1.5">
              <Button variant="outline" size="sm" onClick={gotoPrevBlank} className="flex-1 gap-1">
                <ChevronLeft className="w-3.5 h-3.5" /> 上一空
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => gotoSentence(sentenceIdx - 1)}
                disabled={sentenceIdx === 0}
                className="flex-1 gap-1"
              >
                上句
              </Button>
              <Button size="sm" onClick={nextSentence} className="flex-[1.4] gap-1">
                下句 <ChevronRight className="w-3.5 h-3.5" />
              </Button>
              <Button variant="outline" size="sm" onClick={gotoNextBlank} className="flex-1 gap-1">
                下一空 <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 选句面板 */}
      <Dialog open={showPicker} onOpenChange={setShowPicker}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>选句 · {practiceSentences.length} 句</DialogTitle>
            <DialogDescription>
              点击任意句子直接跳转（{intensiveMode === 'keypoint' ? '考点精听模式 · 仅答案依据句' : '逐句精听模式 · 全文句子'}）
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 max-h-80 overflow-y-auto custom-scrollbar">
            {practiceSentences.map((s, i) => (
              <button
                key={s.idx}
                onClick={() => gotoSentence(i)}
                className={`h-10 rounded-lg border text-sm font-mono-tabular font-semibold transition-colors ${
                  i === sentenceIdx
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'hover:bg-accent hover:text-accent-foreground'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
