'use client'

import { useRef, useState, useEffect, useMemo, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  RotateCw,
  FileText,
  Eye,
  EyeOff,
  Headphones,
  Download,
  AlertCircle,
  Loader2,
  BookOpen,
  Sparkles,
  Quote,
  Crosshair,
  Highlighter,
  Languages,
  Search as BookSearch,
  ExternalLink,
  X,
} from 'lucide-react'
import type { VocabularyItem, GoodSentence, TranscriptSentence, Question } from '@/lib/types'
import { registerSeekHandler } from '@/lib/audio-bus'
import { tickStudyActivity } from '@/lib/study-tracker'

interface AudioPlayerProps {
  audioUrl: string
  title: string
  transcript: string
  durationSec: number
  showTranscript: boolean
  onToggleTranscript: () => void
  vocabulary?: VocabularyItem[]
  goodSentences?: GoodSentence[]
  sentences?: TranscriptSentence[]
  questions?: Question[]
  passageId: string
  showTranslation?: boolean
  showAnswerSentences?: boolean
  onToggleTranslation?: () => void
  onToggleAnswerSentences?: () => void
  /** 仅播放音频中的这个时间窗口（秒，绝对时间）。用于把一个 Section 的音频按「Conversation One / Two …」拆成多篇。 */
  rangeStart?: number
  rangeEnd?: number
}

export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '00:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** 精确时间戳显示：mm:ss.d（保留 0.1 秒精度） */
function formatTimePrecise(seconds: number | undefined): string {
  if (seconds === undefined || !isFinite(seconds) || seconds < 0) return '--:--'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${s.toFixed(1).padStart(4, '0')}`
}

// 将 transcript 按段落分割，识别说话人标签 M:/F:（无逐句时间戳时的回退渲染）
interface TranscriptParagraph {
  speaker?: 'M' | 'F'
  text: string
}

function parseTranscript(text: string): TranscriptParagraph[] {
  const paragraphs = text.split(/\n\n+/).filter((p) => p.trim())
  return paragraphs.map((p) => {
    const trimmed = p.trim()
    const match = trimmed.match(/^([MF]):[\s\S]*(.*)/)
    if (match && trimmed.startsWith(`${match[1]}:`)) {
      return { speaker: match[1] as 'M' | 'F', text: trimmed.slice(2).trim() }
    }
    return { text: trimmed }
  })
}

/** 说话人识别：句首 M:/W: 标签 */
function splitSpeaker(en: string): { speaker?: 'M' | 'W'; text: string } {
  const m = en.match(/^([MW]):\s*([\s\S]*)/)
  if (m) return { speaker: m[1] as 'M' | 'W', text: m[2].trim() }
  return { text: en }
}

export function AudioPlayer({
  audioUrl,
  title,
  transcript,
  durationSec,
  showTranscript,
  onToggleTranscript,
  vocabulary = [],
  goodSentences = [],
  sentences,
  questions = [],
  passageId,
  showTranslation = false,
  showAnswerSentences = false,
  onToggleTranslation,
  onToggleAnswerSentences,
  rangeStart,
  rangeEnd,
}: AudioPlayerProps) {
  // 播放窗口：默认整段音频
  const wStart = rangeStart !== undefined && isFinite(rangeStart) ? Math.max(0, rangeStart) : 0
  const wEnd = rangeEnd !== undefined && isFinite(rangeEnd) && rangeEnd > wStart ? rangeEnd : Math.max(wStart, durationSec)
  const windowLen = Math.max(0.1, wEnd - wStart)
  const windowed = wStart > 0 || (rangeEnd !== undefined && rangeEnd < durationSec - 0.5)
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(durationSec)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [wordLookup, setWordLookup] = useState<string | null>(null)

  // 查词模式：开启后句子中的单词可点击查词
  const [wordMode, setWordMode] = useState(false)

  const hasTimestamps = !!sentences && sentences.length > 0 && sentences.some((s) => typeof s.start === 'number')

  // 答案句索引 → 关联题号（用于下划线 + 题号标签）
  const answerSentenceMap = useMemo(() => {
    const map = new Map<number, number[]>()
    questions.forEach((q) => {
      if (!q.answerSentenceIndices) return
      q.answerSentenceIndices.forEach((idx) => {
        const arr = map.get(idx) || []
        arr.push(q.number)
        map.set(idx, arr)
      })
    })
    return map
  }, [questions])

  // 当前播放到的句子索引（二分查找）
  const currentSentenceIdx = useMemo(() => {
    if (!hasTimestamps || !sentences) return -1
    let lo = 0
    let hi = sentences.length - 1
    let result = -1
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      const s = sentences[mid]
      if (s.start === undefined) {
        lo = mid + 1
        continue
      }
      if (s.start <= currentTime) {
        result = mid
        lo = mid + 1
      } else {
        hi = mid - 1
      }
    }
    return result
  }, [currentTime, sentences, hasTimestamps])

  // rAF 精确刷新当前时间（timeupdate 事件约 4次/秒，rAF 60fps 更平滑）
  useEffect(() => {
    if (!isPlaying) return
    let raf = 0
    const loop = () => {
      const audio = audioRef.current
      if (audio && !audio.paused) {
        setCurrentTime(audio.currentTime)
        tickStudyActivity() // 播放中记为有效学习
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [isPlaying])

  // 当前句自动滚动（仅播放中且用户未手动滚动时）
  const sentenceListRef = useRef<HTMLDivElement>(null)
  const userScrollingRef = useRef(false)
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const handleSentenceListScroll = useCallback(() => {
    userScrollingRef.current = true
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current)
    scrollTimerRef.current = setTimeout(() => {
      userScrollingRef.current = false
    }, 4000)
  }, [])

  useEffect(() => {
    if (!hasTimestamps || currentSentenceIdx < 0 || !isPlaying || userScrollingRef.current) return
    const el = sentenceListRef.current?.querySelector<HTMLElement>(`[data-sentence-idx="${currentSentenceIdx}"]`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [currentSentenceIdx, hasTimestamps, isPlaying])

  // 回到当前句
  const locateCurrentSentence = () => {
    if (currentSentenceIdx < 0) return
    const el = sentenceListRef.current?.querySelector<HTMLElement>(`[data-sentence-idx="${currentSentenceIdx}"]`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.classList.add('animate-pulse')
      setTimeout(() => el.classList.remove('animate-pulse'), 1000)
    }
  }

  // 点击句时间戳跳转（seconds 为音频绝对时间）
  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current
    if (!audio || error) return
    audio.currentTime = seconds
    setCurrentTime(seconds)
    audio.play().catch(() => {})
  }, [error])

  // 注册跨组件 seek（QuestionCard「听本题」）
  useEffect(() => {
    if (!passageId) return
    return registerSeekHandler(passageId, (seconds) => {
      const audio = audioRef.current
      if (!audio) return
      audio.currentTime = seconds
      setCurrentTime(seconds)
      audio.play().catch(() => {})
    })
  }, [passageId])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    // 切换音频时重置所有状态
    setLoading(true)
    setError(null)
    setIsPlaying(false)
    setCurrentTime(wStart)
    setDuration(durationSec)

    const onTimeUpdate = () => {
      // 窗口播放：到达本篇结尾自动停下，并把进度归零到本篇起点
      if (audio.currentTime >= wEnd) {
        audio.pause()
        audio.currentTime = wStart
        setCurrentTime(wStart)
        return
      }
      if (audio.currentTime < wStart) {
        setCurrentTime(wStart)
        return
      }
      setCurrentTime(audio.currentTime)
    }
    const onLoadedMetadata = () => {
      if (isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration)
      }
      // 窗口播放：元数据就绪后先定位到本篇起点
      if (windowed) {
        try { audio.currentTime = wStart } catch { /* ignore */ }
      }
      setLoading(false)
      setError(null)
    }
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    const onEnded = () => setIsPlaying(false)
    const onWaiting = () => setLoading(true)
    const onCanPlay = () => { setLoading(false); setError(null) }
    const onError = () => {
      setLoading(false)
      setError('音频加载失败，请检查网络或稍后重试。你仍可查看下方听力原文进行练习。')
    }
    const onDurationChange = () => {
      if (isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration)
      }
    }

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('waiting', onWaiting)
    audio.addEventListener('canplay', onCanPlay)
    audio.addEventListener('error', onError)
    audio.addEventListener('durationchange', onDurationChange)

    // 主动触发加载
    audio.load()

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('waiting', onWaiting)
      audio.removeEventListener('canplay', onCanPlay)
      audio.removeEventListener('error', onError)
      audio.removeEventListener('durationchange', onDurationChange)
    }
  }, [audioUrl, durationSec, wStart, wEnd, windowed])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio || error) return
    if (isPlaying) {
      audio.pause()
    } else {
      tickStudyActivity()
      // 窗口播放：若当前不在本篇范围内，先回到本篇起点
      if (audio.currentTime < wStart || audio.currentTime >= wEnd - 0.05) {
        audio.currentTime = wStart
        setCurrentTime(wStart)
      }
      audio.play().catch(() => {
        setError('播放失败，请点击重试或直接查看原文。')
      })
    }
  }

  const handleSeek = (value: number[]) => {
    const audio = audioRef.current
    if (!audio || error) return
    const newTime = wStart + (value[0] / 100) * windowLen
    audio.currentTime = newTime
    setCurrentTime(newTime)
  }

  const handleVolumeChange = (value: number[]) => {
    const v = value[0] / 100
    setVolume(v)
    if (audioRef.current) {
      audioRef.current.volume = v
      audioRef.current.muted = v === 0
    }
    setMuted(v === 0)
  }

  const toggleMute = () => {
    const audio = audioRef.current
    if (!audio) return
    const newMuted = !muted
    audio.muted = newMuted
    setMuted(newMuted)
  }

  const skipTime = (delta: number) => {
    const audio = audioRef.current
    if (!audio || error) return
    const newTime = Math.max(wStart, Math.min(wEnd, audio.currentTime + delta))
    audio.currentTime = newTime
    setCurrentTime(newTime)
  }

  const changePlaybackRate = () => {
    const rates = [1, 1.25, 1.5, 0.75]
    const idx = rates.indexOf(playbackRate)
    const newRate = rates[(idx + 1) % rates.length]
    setPlaybackRate(newRate)
    if (audioRef.current) audioRef.current.playbackRate = newRate
  }

  const retry = () => {
    setError(null)
    setLoading(true)
    if (audioRef.current) {
      audioRef.current.load()
    }
  }

  // 进度与时间显示均相对于本篇窗口
  const relTime = Math.min(Math.max(0, currentTime - wStart), windowLen)
  const shownDuration = windowed ? windowLen : duration
  const progress = shownDuration > 0 ? (relTime / shownDuration) * 100 : 0

  const paragraphs = useMemo(() => parseTranscript(transcript), [transcript])

  // 句子分词（查词模式用）
  const renderSentenceWords = (en: string) => {
    const parts = en.split(/(\b[A-Za-z][A-Za-z'’-]+\b)/g)
    return parts.map((part, i) => {
      if (/^[A-Za-z][A-Za-z'’-]+$/.test(part)) {
        return (
          <button
            key={i}
            type="button"
            className="hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded px-0.5 -mx-0.5 transition-colors"
            onClick={(e) => {
              e.stopPropagation()
              setWordLookup(part)
            }}
            title={`查词：${part}`}
          >
            {part}
          </button>
        )
      }
      return <span key={i}>{part}</span>
    })
  }

  return (
    <Card className="overflow-hidden border-emerald-200 dark:border-emerald-900">
      {/* 头部 */}
      <div className="flex items-center justify-between p-3 sm:p-4 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 border-b">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
            <Headphones className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <span>听力音频</span>
              <Badge variant="outline" className="text-[9px] py-0 px-1 gap-0.5 font-mono-tabular">
                REAL AUDIO
              </Badge>
              {hasTimestamps && (
                <Badge variant="outline" className="text-[9px] py-0 px-1 gap-0.5 font-mono-tabular text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800">
                  <Crosshair className="w-2.5 h-2.5" /> 句级同步
                </Badge>
              )}
              {loading && !error && (
                <Loader2 className="w-3 h-3 animate-spin text-emerald-600" />
              )}
            </div>
            <h3 className="text-sm sm:text-base font-semibold truncate">{title}</h3>
          </div>
        </div>
        <Badge variant="secondary" className="shrink-0 text-[10px] sm:text-xs font-mono-tabular">
          {formatTime(shownDuration)}
        </Badge>
      </div>

      {/* 播放器主体 */}
      <div className="p-4 sm:p-5">
        <audio ref={audioRef} src={audioUrl} preload="metadata" />

        {/* 错误提示 */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1 text-xs text-amber-800 dark:text-amber-300">
              <p className="font-semibold mb-0.5">音频暂时无法播放</p>
              <p>{error}</p>
              <Button variant="outline" size="sm" onClick={retry} className="mt-2 h-7 text-xs gap-1">
                <RotateCcw className="w-3 h-3" /> 重试
              </Button>
            </div>
          </div>
        )}

        {/* 进度条 */}
        <div className="mb-4">
          <Slider
            value={[progress]}
            onValueChange={handleSeek}
            max={100}
            step={0.1}
            className="w-full"
            disabled={!!error}
          />
          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground font-mono-tabular">
            <span className="tabular-nums">{formatTime(relTime)}</span>
            <span className="tabular-nums">{formatTime(shownDuration)}</span>
          </div>
        </div>

        {/* 控制按钮 */}
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => skipTime(-10)}
              className="h-9 w-9 sm:h-10 sm:w-10"
              aria-label="后退10秒"
              disabled={!!error}
            >
              <RotateCcw className="w-4 h-4" />
            </Button>

            <Button
              onClick={togglePlay}
              size="icon"
              className="h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md"
              aria-label={isPlaying ? '暂停' : '播放'}
              disabled={!!error}
            >
              {loading && !error ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => skipTime(10)}
              className="h-9 w-9 sm:h-10 sm:w-10"
              aria-label="前进10秒"
              disabled={!!error}
            >
              <RotateCw className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={changePlaybackRate}
              className="text-xs font-semibold font-mono-tabular tabular-nums h-8 px-2"
              aria-label="切换播放速度"
              disabled={!!error}
            >
              {playbackRate}x
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMute}
              className="h-9 w-9 hidden sm:flex"
              aria-label={muted ? '取消静音' : '静音'}
              disabled={!!error}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
            <div className="hidden sm:block w-24">
              <Slider
                value={[muted ? 0 : volume * 100]}
                onValueChange={handleVolumeChange}
                max={100}
                step={1}
                disabled={!!error}
              />
            </div>
          </div>
        </div>

        {/* 移动端音量 */}
        <div className="flex items-center gap-2 mt-3 sm:hidden">
          <Button variant="ghost" size="icon" onClick={toggleMute} className="h-8 w-8" disabled={!!error}>
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
          <Slider
            value={[muted ? 0 : volume * 100]}
            onValueChange={handleVolumeChange}
            max={100}
            step={1}
            className="flex-1"
            disabled={!!error}
          />
        </div>

        {/* 听力原文工具栏 + 好词好句切换 */}
        <div className="mt-4 pt-4 border-t flex flex-wrap items-center gap-2">
          <Button
            variant={showTranscript ? 'default' : 'outline'}
            size="sm"
            onClick={onToggleTranscript}
            className="gap-1.5"
          >
            {showTranscript ? (
              <>
                <EyeOff className="w-4 h-4" /> 隐藏原文
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" /> 查看原文
              </>
            )}
          </Button>
          {audioUrl && (
            <a href={audioUrl} download className="inline-flex">
              <Button variant="ghost" size="sm" className="gap-1.5">
                <Download className="w-4 h-4" /> 下载音频
              </Button>
            </a>
          )}
          {hasTimestamps && showTranscript && (
            <>
              {onToggleAnswerSentences && (
                <Button
                  variant={showAnswerSentences ? 'default' : 'outline'}
                  size="sm"
                  onClick={onToggleAnswerSentences}
                  className="gap-1.5"
                  title="下划线标出每道题的答案依据句"
                >
                  <Highlighter className="w-4 h-4" /> 答案句
                </Button>
              )}
              {onToggleTranslation && (
                <Button
                  variant={showTranslation ? 'default' : 'outline'}
                  size="sm"
                  onClick={onToggleTranslation}
                  className="gap-1.5"
                  title="显示/隐藏中文翻译"
                >
                  <Languages className="w-4 h-4" /> 翻译
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={locateCurrentSentence}
                className="gap-1.5"
                title="滚动到当前播放的句子"
              >
                <Crosshair className="w-4 h-4" /> 回到当前句
              </Button>
            </>
          )}
          {hasTimestamps && (
            <Button
              variant={wordMode ? 'default' : 'outline'}
              size="sm"
              onClick={() => setWordMode(!wordMode)}
              className="gap-1.5"
              title="开启后点击句子中的单词即可查词"
            >
              <BookSearch className="w-4 h-4" /> 查词模式
            </Button>
          )}
          {(vocabulary.length > 0 || goodSentences.length > 0) && (
            <Button
              variant={showAnalysis ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowAnalysis(!showAnalysis)}
              className="gap-1.5 ml-auto"
            >
              <Sparkles className="w-4 h-4" />
              {showAnalysis ? '隐藏好词好句' : '好词好句'}
            </Button>
          )}
        </div>

        {/* 听力原文 —— 逐句时间戳版（精确到 0.1s 显示，0.01s 对齐） */}
        {showTranscript && hasTimestamps && sentences && (
          <div className="mt-4 p-4 rounded-lg bg-muted/40 border border-dashed">
            <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 font-mono-tabular">
                <FileText className="w-3.5 h-3.5" />
                听力原文 TRANSCRIPT · {sentences.length} 句 · 点击时间戳跳转
              </div>
              {showAnswerSentences && (
                <div className="text-[10px] text-muted-foreground font-mono-tabular flex items-center gap-1">
                  <span className="inline-block w-6 h-0.5 bg-emerald-600/70 align-middle" /> 答案依据句
                </div>
              )}
            </div>
            <div
              ref={sentenceListRef}
              onScroll={handleSentenceListScroll}
              className="text-sm leading-loose max-h-96 overflow-y-auto custom-scrollbar pr-2 space-y-0.5"
            >
              {sentences.map((s, i) => {
                const isCurrent = i === currentSentenceIdx && isPlaying
                const answerQs = answerSentenceMap.get(i)
                const isAnswer = showAnswerSentences && !!answerQs
                const speaker = splitSpeaker(s.en)
                return (
                  <div
                    key={i}
                    data-sentence-idx={i}
                    className={`group flex items-start gap-2 rounded-md px-2 py-1 -mx-1 transition-colors scroll-mt-24 ${
                      isCurrent
                        ? 'bg-emerald-100/80 dark:bg-emerald-900/50 border-l-4 border-emerald-600'
                        : isAnswer
                          ? 'border-l-4 border-transparent hover:bg-muted/60'
                          : 'border-l-4 border-transparent hover:bg-muted/60'
                    }`}
                  >
                    {/* 时间戳 */}
                    <button
                      type="button"
                      onClick={() => s.start !== undefined && seekTo(s.start)}
                      className={`shrink-0 text-[10px] font-mono-tabular tabular-nums mt-1.5 px-1.5 py-0.5 rounded transition-all ${
                        isCurrent
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-muted text-muted-foreground hover:bg-emerald-600 hover:text-white opacity-70 group-hover:opacity-100'
                      }`}
                      title={`跳到 ${formatTimePrecise(s.start !== undefined ? s.start - wStart : undefined)}`}
                    >
                      {formatTimePrecise(s.start !== undefined ? s.start - wStart : undefined)}
                    </button>
                    {/* 句子文本 + 翻译 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-1.5 flex-wrap">
                        {speaker.speaker && (
                          <Badge
                            variant="outline"
                            className={`text-[9px] py-0 px-1 font-mono-tabular shrink-0 mt-1 ${
                              speaker.speaker === 'M'
                                ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-800'
                                : 'bg-pink-50 dark:bg-pink-950/30 text-pink-700 dark:text-pink-400 border-pink-300 dark:border-pink-800'
                            }`}
                          >
                            {speaker.speaker === 'M' ? '👨 男声' : '👩 女声'}
                          </Badge>
                        )}
                        <p
                          className={`font-prose flex-1 min-w-0 ${
                            isCurrent ? 'text-foreground font-semibold' : 'text-foreground/90'
                          } ${isAnswer ? 'underline decoration-emerald-600/80 decoration-2 underline-offset-4' : ''}`}
                        >
                          {wordMode ? renderSentenceWords(speaker.text) : speaker.text}
                        </p>
                      </div>
                      {showTranslation && s.cn && (
                        <p className="text-xs text-muted-foreground mt-1 pl-1">{s.cn}</p>
                      )}
                      {isAnswer && answerQs && (
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {answerQs.map((qn) => (
                            <span
                              key={qn}
                              className="inline-flex items-center h-5 px-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold"
                            >
                              Q{qn} 答案句
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* 听力原文 —— 段落回退版（无逐句时间戳数据时） */}
        {showTranscript && !hasTimestamps && (
          <div className="mt-4 p-4 rounded-lg bg-muted/40 border border-dashed">
            <div className="flex items-center gap-1.5 mb-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400 font-mono-tabular">
              <FileText className="w-3.5 h-3.5" />
              听力原文 TRANSCRIPT
            </div>
            <div className="font-prose text-sm leading-loose space-y-3 max-h-96 overflow-y-auto custom-scrollbar pr-2">
              {paragraphs.map((para, i) => (
                <div key={i} className="leading-relaxed">
                  {para.speaker && (
                    <Badge
                      variant="outline"
                      className={`mr-2 text-[10px] font-mono-tabular align-middle ${
                        para.speaker === 'M'
                          ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-800'
                          : 'bg-pink-50 dark:bg-pink-950/30 text-pink-700 dark:text-pink-400 border-pink-300 dark:border-pink-800'
                      }`}
                    >
                      {para.speaker === 'M' ? '👨 男声' : '👩 女声'}
                    </Badge>
                  )}
                  <span className={para.speaker ? '' : 'text-foreground/90'}>{para.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 好词好句分析 */}
        {showAnalysis && (vocabulary.length > 0 || goodSentences.length > 0) && (
          <div className="mt-4 space-y-4">
            {/* 好词 */}
            {vocabulary.length > 0 && (
              <div className="p-4 rounded-lg bg-violet-50/40 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-900">
                <div className="flex items-center gap-1.5 mb-3 text-xs font-semibold text-violet-700 dark:text-violet-400 font-mono-tabular">
                  <BookOpen className="w-3.5 h-3.5" />
                  好词分析 KEY VOCABULARY
                </div>
                <div className="space-y-2">
                  {vocabulary.map((v, i) => (
                    <div key={i} className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm p-2 rounded bg-background/60">
                      <span className="font-bold font-mono text-violet-700 dark:text-violet-400">{v.word}</span>
                      <span className="text-xs text-muted-foreground font-mono-tabular">{v.phonetic}</span>
                      <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">{v.pos}</span>
                      <span className="text-foreground/80">{v.meaning}</span>
                      <div className="w-full text-xs text-muted-foreground font-prose italic mt-0.5 pl-2 border-l-2 border-violet-300 dark:border-violet-700">
                        e.g. {v.example}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* 好句 */}
            {goodSentences.length > 0 && (
              <div className="p-4 rounded-lg bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900">
                <div className="flex items-center gap-1.5 mb-3 text-xs font-semibold text-amber-700 dark:text-amber-400 font-mono-tabular">
                  <Quote className="w-3.5 h-3.5" />
                  好句赏析 GOOD SENTENCES
                </div>
                <div className="space-y-3">
                  {goodSentences.map((s, i) => (
                    <div key={i} className="p-3 rounded bg-background/60 border-l-4 border-amber-400 dark:border-amber-600">
                      <p className="font-prose text-sm text-foreground leading-relaxed mb-1">
                        <span className="text-amber-600 dark:text-amber-500 mr-1">"</span>
                        {s.en}
                        <span className="text-amber-600 dark:text-amber-500 ml-1">"</span>
                      </p>
                      <p className="text-xs text-muted-foreground font-prose mb-2">{s.cn}</p>
                      <div className="text-xs text-foreground/70 bg-amber-50/50 dark:bg-amber-950/20 p-2 rounded font-prose leading-relaxed">
                        <span className="font-semibold text-amber-700 dark:text-amber-400">句型分析：</span>
                        {s.analysis}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 查词弹窗 */}
      <Dialog open={!!wordLookup} onOpenChange={(open) => !open && setWordLookup(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookSearch className="w-5 h-5 text-emerald-600" />
              查词：{wordLookup}
            </DialogTitle>
            <DialogDescription>
              点击下方词典链接查询释义（在新标签页打开）。
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            {[
              { name: '有道词典', url: `https://dict.youdao.com/result?word=${encodeURIComponent(wordLookup || '')}&lang=en` },
              { name: 'Bing 词典', url: `https://www.bing.com/dict/search?q=${encodeURIComponent(wordLookup || '')}` },
              { name: 'Cambridge 剑桥词典', url: `https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent((wordLookup || '').toLowerCase())}` },
              { name: 'Google 翻译', url: `https://translate.google.com/?sl=en&tl=zh-CN&text=${encodeURIComponent(wordLookup || '')}&op=translate` },
            ].map((d) => (
              <a
                key={d.name}
                href={d.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between px-4 py-2.5 rounded-lg border hover:bg-accent hover:text-accent-foreground transition-colors text-sm"
              >
                <span>{d.name}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-60" />
              </a>
            ))}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                if (wordLookup) navigator.clipboard?.writeText(wordLookup).catch(() => {})
              }}
            >
              复制单词
            </Button>
            <Button variant="outline" onClick={() => setWordLookup(null)}>
              <X className="w-4 h-4" /> 关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
