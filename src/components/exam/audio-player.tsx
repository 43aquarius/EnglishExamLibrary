'use client'

import { useRef, useState, useEffect } from 'react'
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
  Download,
  AlertCircle,
  Loader2,
  BookOpen,
  Sparkles,
  Quote,
} from 'lucide-react'
import type { VocabularyItem, GoodSentence } from '@/lib/types'

interface AudioPlayerProps {
  audioUrl: string
  title: string
  transcript: string
  durationSec: number
  showTranscript: boolean
  onToggleTranscript: () => void
  vocabulary?: VocabularyItem[]
  goodSentences?: GoodSentence[]
}

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '00:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// 将 transcript 按段落分割，识别说话人标签 M:/F:
interface TranscriptParagraph {
  speaker?: 'M' | 'F'
  text: string
}

function parseTranscript(text: string): TranscriptParagraph[] {
  const paragraphs = text.split(/\n\n+/).filter((p) => p.trim())
  return paragraphs.map((p) => {
    const trimmed = p.trim()
    const match = trimmed.match(/^([MF]):\s*(.*)/s)
    if (match) {
      return { speaker: match[1] as 'M' | 'F', text: match[2].trim() }
    }
    return { text: trimmed }
  })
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
}: AudioPlayerProps) {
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

  const paragraphs = parseTranscript(transcript)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    // 切换音频时重置所有状态
    setLoading(true)
    setError(null)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(durationSec)

    const onTimeUpdate = () => setCurrentTime(audio.currentTime)
    const onLoadedMetadata = () => {
      if (isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration)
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
  }, [audioUrl, durationSec])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio || error) return
    if (isPlaying) {
      audio.pause()
    } else {
      audio.play().catch(() => {
        setError('播放失败，请点击重试或直接查看原文。')
      })
    }
  }

  const handleSeek = (value: number[]) => {
    const audio = audioRef.current
    if (!audio || error) return
    const newTime = (value[0] / 100) * duration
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
    const newTime = Math.max(0, Math.min(duration, audio.currentTime + delta))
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

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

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
              {loading && !error && (
                <Loader2 className="w-3 h-3 animate-spin text-emerald-600" />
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
            <span className="tabular-nums">{formatTime(currentTime)}</span>
            <span className="tabular-nums">{formatTime(duration)}</span>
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

        {/* 听力原文 + 好词好句切换 */}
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

        {/* 听力原文 —— 排版优化：段落分明、说话人标识 */}
        {showTranscript && (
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
    </Card>
  )
}
