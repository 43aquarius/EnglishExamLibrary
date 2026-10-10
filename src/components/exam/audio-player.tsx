'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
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
  Speaker,
  Loader2,
} from 'lucide-react'

interface AudioPlayerProps {
  transcript: string
  title: string
  durationSec: number
  showTranscript: boolean
  onToggleTranscript: () => void
}

// 将带换行的 transcript 拆分成句子，便于边界控制与高亮
function splitSentences(text: string): string[] {
  // 先按换行/句号/问号/叹号切，保留分隔
  const rough = text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
  return rough.length > 0 ? rough : [text]
}

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '00:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// 估算朗读时长：英文约 150 词/分钟
function estimateDuration(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(10, Math.round((words / 150) * 60))
}

export function AudioPlayer({
  transcript,
  title,
  durationSec,
  showTranscript,
  onToggleTranscript,
}: AudioPlayerProps) {
  const [sentences, setSentences] = useState<string[]>(() => splitSentences(transcript))
  const [currentIdx, setCurrentIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(() => estimateDuration(transcript))
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(-1)
  const [voiceReady, setVoiceReady] = useState(false)
  const [supported, setSupported] = useState(true)
  const startTimeRef = useRef<number>(0)
  const elapsedBeforePauseRef = useRef<number>(0)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  // 检测浏览器支持 + 等待 voices 加载（即使没有 voices 也可用默认 voice 朗读）
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false)
      return
    }
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      if (voices.length > 0) {
        setVoiceReady(true)
      } else {
        // 某些环境（headless Chrome）没有预装 voices，但仍可朗读
        // 触发一次 speak 测试是否真的能工作
        setVoiceReady(true)
      }
    }
    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices
    // 兜底：300ms 后强制 ready（即使没有 voices 也允许播放，浏览器会用默认 voice）
    const t = setTimeout(() => setVoiceReady(true), 300)
    return () => {
      clearTimeout(t)
      window.speechSynthesis.onvoiceschanged = null
    }
  }, [])

  // 选择英语语音（优先 en-US/en-GB native）
  const pickEnglishVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
    const voices = window.speechSynthesis.getVoices()
    if (voices.length === 0) return null
    // 优先选英语母语女声
    const preferred = voices.find((v) => /en[-_]?(US|GB)/i.test(v.lang) && /female|samantha|google|microsoft|zira/i.test(v.name))
      || voices.find((v) => /en[-_]?US/i.test(v.lang))
      || voices.find((v) => /en[-_]?GB/i.test(v.lang))
      || voices.find((v) => /^en/i.test(v.lang))
    return preferred || null
  }, [])

  // 朗读一句 —— 用 ref 持有函数以支持自调用（onend 内部递归）
  const speakSentenceRef = useRef<(idx: number) => void>(() => {})

  const speakSentence = useCallback((idx: number) => {
    if (idx >= sentences.length) {
      // 朗读结束
      setIsPlaying(false)
      setIsPaused(false)
      setActiveSentenceIdx(-1)
      setCurrentTime(duration)
      setCurrentIdx(0)
    }
    const u = new SpeechSynthesisUtterance(sentences[idx])
    const voice = pickEnglishVoice()
    if (voice) {
      u.voice = voice
      u.lang = voice.lang
    } else {
      u.lang = 'en-US'
    }
    u.rate = playbackRate
    u.pitch = 1
    u.volume = muted ? 0 : volume

    u.onstart = () => {
      setActiveSentenceIdx(idx)
    }
    u.onend = () => {
      // 进入下一句
      setCurrentIdx(idx + 1)
      speakSentenceRef.current(idx + 1)
    }
    u.onerror = (e) => {
      // 错误时跳过这句继续下一句（除非是 interrupted，那是正常暂停/取消）
      if (e.error === 'interrupted' || e.error === 'canceled') return
      setCurrentIdx(idx + 1)
      speakSentenceRef.current(idx + 1)
    }

    utteranceRef.current = u
    window.speechSynthesis.speak(u)
  }, [playbackRate, volume, muted, pickEnglishVoice, duration, sentences])

  // 同步 ref
  useEffect(() => {
    speakSentenceRef.current = speakSentence
  }, [speakSentence])

  // 播放
  const handlePlay = useCallback(() => {
    if (!supported) return
    if (isPlaying && isPaused) {
      // 从暂停恢复
      window.speechSynthesis.resume()
      setIsPaused(false)
      startTimeRef.current = Date.now()
      return
    }
    // 从头开始或继续
    if (currentIdx >= sentences.length) {
      setCurrentIdx(0)
      elapsedBeforePauseRef.current = 0
      setCurrentTime(0)
    }
    setIsPlaying(true)
    setIsPaused(false)
    startTimeRef.current = Date.now()
    speakSentence(currentIdx)
  }, [supported, isPlaying, isPaused, speakSentence])

  // 暂停
  const handlePause = useCallback(() => {
    if (!supported) return
    window.speechSynthesis.pause()
    setIsPaused(true)
    elapsedBeforePauseRef.current += (Date.now() - startTimeRef.current) / 1000
  }, [supported])

  const togglePlay = () => {
    if (isPlaying && !isPaused) handlePause()
    else handlePlay()
  }

  // 跳到指定句
  const seekToSentence = useCallback((idx: number) => {
    if (!supported) return
    window.speechSynthesis.cancel()
    setCurrentIdx(idx)
    elapsedBeforePauseRef.current = (idx / sentences.length) * duration
    setCurrentTime(elapsedBeforePauseRef.current)
    if (isPlaying && !isPaused) {
      speakSentence(idx)
    }
  }, [supported, duration, isPlaying, isPaused, speakSentence])

  // 进度条跳转（按句子跳）
  const handleSeek = (value: number[]) => {
    const pct = value[0] / 100
    const targetIdx = Math.min(sentences.length - 1, Math.floor(pct * sentences.length))
    seekToSentence(targetIdx)
  }

  // 音量
  const handleVolumeChange = (value: number[]) => {
    const v = value[0] / 100
    setVolume(v)
    setMuted(v === 0)
  }

  const toggleMute = () => {
    const newMuted = !muted
    setMuted(newMuted)
  }

  // 快进/后退：跳句
  const skipSentences = (delta: number) => {
    const newIdx = Math.max(0, Math.min(sentences.length - 1, currentIdx + delta))
    seekToSentence(newIdx)
  }

  // 播放速度
  const changePlaybackRate = () => {
    const rates = [0.75, 1, 1.1, 1.25, 1.5]
    const idx = rates.indexOf(playbackRate)
    const newRate = rates[(idx + 1) % rates.length]
    setPlaybackRate(newRate)
    // 如果正在播放，需要重新朗读当前句以应用新速度
    if (isPlaying && !isPaused) {
      window.speechSynthesis.cancel()
      setTimeout(() => speakSentence(currentIdx), 50)
    }
  }

  // 计时器：更新 currentTime
  useEffect(() => {
    if (!isPlaying || isPaused) return
    const interval = setInterval(() => {
      const elapsed = elapsedBeforePauseRef.current + (Date.now() - startTimeRef.current) / 1000
      setCurrentTime(Math.min(duration, elapsed))
    }, 250)
    return () => clearInterval(interval)
  }, [isPlaying, isPaused, duration])

  // 卸载/切换时取消朗读
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  // 切换段落时重置
  useEffect(() => {
    setSentences(splitSentences(transcript))
    setDuration(estimateDuration(transcript))
    setCurrentIdx(0)
    elapsedBeforePauseRef.current = 0
    setCurrentTime(0)
    setActiveSentenceIdx(-1)
    setIsPlaying(false)
    setIsPaused(false)
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }, [transcript])

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  // 不支持时显示提示
  if (!supported) {
    return (
      <Card className="overflow-hidden border-amber-200 dark:border-amber-900">
        <div className="p-4 bg-amber-50 dark:bg-amber-950/30 text-sm text-amber-800 dark:text-amber-300">
          <Headphones className="w-5 h-5 inline mr-2" />
          当前浏览器不支持语音合成，请使用 Chrome / Edge / Safari 浏览器以使用听力播放功能。
        </div>
        <div className="p-4">
          <Button variant="outline" size="sm" onClick={onToggleTranscript} className="gap-1.5">
            {showTranscript ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showTranscript ? '隐藏原文' : '查看原文'}
          </Button>
          {showTranscript && (
            <div className="mt-3 p-3 rounded-lg bg-muted/50 text-sm leading-relaxed whitespace-pre-line">
              {transcript}
            </div>
          )}
        </div>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden border-emerald-200 dark:border-emerald-900">
      {/* 头部 */}
      <div className="flex items-center justify-between p-3 sm:p-4 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 border-b">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
            <Speaker className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <span>听力音频</span>
              <Badge variant="outline" className="text-[9px] py-0 px-1 gap-0.5 font-mono-tabular">
                TTS
              </Badge>
              {!voiceReady && (
                <Loader2 className="w-3 h-3 animate-spin" />
              )}
            </div>
            <h3 className="text-sm sm:text-base font-semibold truncate">{title}</h3>
          </div>
        </div>
        <Badge variant="secondary" className="shrink-0 text-[10px] sm:text-xs font-mono-tabular">
          {formatTime(duration)}
        </Badge>
      </div>

      {/* 播放器主体 */}
      <div className="p-4 sm:p-5">
        {/* 进度条 */}
        <div className="mb-4">
          <Slider
            value={[progress]}
            onValueChange={handleSeek}
            max={100}
            step={0.5}
            className="w-full"
            disabled={!voiceReady}
          />
          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground font-mono-tabular">
            <span className="tabular-nums">{formatTime(currentTime)}</span>
            <span className="text-[10px]">
              {activeSentenceIdx >= 0 ? `句 ${activeSentenceIdx + 1} / ${sentences.length}` : '准备就绪'}
            </span>
            <span className="tabular-nums">{formatTime(duration)}</span>
          </div>
        </div>

        {/* 控制按钮 */}
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => skipSentences(-1)}
              className="h-9 w-9 sm:h-10 sm:w-10"
              aria-label="上一句"
              disabled={!voiceReady}
            >
              <RotateCcw className="w-4 h-4" />
            </Button>

            <Button
              onClick={togglePlay}
              size="icon"
              className="h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md"
              aria-label={isPlaying && !isPaused ? '暂停' : '播放'}
              disabled={!voiceReady}
            >
              {isPlaying && !isPaused ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => skipSentences(1)}
              className="h-9 w-9 sm:h-10 sm:w-10"
              aria-label="下一句"
              disabled={!voiceReady}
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
              disabled={!voiceReady}
            >
              {playbackRate}x
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMute}
              className="h-9 w-9 hidden sm:flex"
              aria-label={muted ? '取消静音' : '静音'}
              disabled={!voiceReady}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
            <div className="hidden sm:block w-24">
              <Slider
                value={[muted ? 0 : volume * 100]}
                onValueChange={handleVolumeChange}
                max={100}
                step={1}
                disabled={!voiceReady}
              />
            </div>
          </div>
        </div>

        {/* 移动端音量 */}
        <div className="flex items-center gap-2 mt-3 sm:hidden">
          <Button variant="ghost" size="icon" onClick={toggleMute} className="h-8 w-8" disabled={!voiceReady}>
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
          <Slider
            value={[muted ? 0 : volume * 100]}
            onValueChange={handleVolumeChange}
            max={100}
            step={1}
            className="flex-1"
            disabled={!voiceReady}
          />
        </div>

        {/* TTS 提示 */}
        {!voiceReady && (
          <div className="mt-3 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
            <Loader2 className="w-3 h-3 animate-spin" />
            正在加载语音引擎...
          </div>
        )}

        {/* 听力原文切换 */}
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
          <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            <FileText className="w-3 h-3" />
            <span>逐句朗读 · 跟读练习</span>
          </div>
        </div>

        {/* 听力原文 - 带当前句高亮 */}
        {showTranscript && (
          <div className="mt-4 p-4 rounded-lg bg-muted/50 border border-dashed">
            <div className="flex items-center gap-1.5 mb-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400 font-mono-tabular">
              <FileText className="w-3.5 h-3.5" />
              听力原文 TRANSCRIPT
            </div>
            <div className="text-sm leading-relaxed max-h-80 overflow-y-auto custom-scrollbar pr-2 space-y-1">
              {sentences.map((s, i) => (
                <span
                  key={i}
                  onClick={() => seekToSentence(i)}
                  className={`cursor-pointer transition-colors rounded px-0.5 ${
                    i === activeSentenceIdx
                      ? 'bg-emerald-200/70 dark:bg-emerald-700/40 font-medium'
                      : i < currentIdx
                      ? 'text-muted-foreground'
                      : 'text-foreground'
                  }`}
                >
                  {s}{' '}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
