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
  Download,
  Headphones,
} from 'lucide-react'

interface AudioPlayerProps {
  audioUrl: string
  title: string
  transcript: string
  durationSec: number
  showTranscript: boolean
  onToggleTranscript: () => void
}

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '00:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function AudioPlayer({
  audioUrl,
  title,
  transcript,
  durationSec,
  showTranscript,
  onToggleTranscript,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(durationSec)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onTimeUpdate = () => setCurrentTime(audio.currentTime)
    const onLoadedMetadata = () => {
      if (isFinite(audio.duration)) setDuration(audio.duration)
    }
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    const onEnded = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onEnded)

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onEnded)
    }
  }, [])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
    } else {
      audio.play().catch(() => {
        // 浏览器策略下播放失败 - 静默处理
      })
    }
  }

  const handleSeek = (value: number[]) => {
    const audio = audioRef.current
    if (!audio) return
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
    if (!audio) return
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

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <Card className="overflow-hidden border-emerald-200 dark:border-emerald-900">
      {/* 头部标识 */}
      <div className="flex items-center justify-between p-3 sm:p-4 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 border-b">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
            <Headphones className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">听力音频</div>
            <h3 className="text-sm sm:text-base font-semibold truncate">{title}</h3>
          </div>
        </div>
        <Badge variant="secondary" className="shrink-0 text-[10px] sm:text-xs">
          {formatTime(duration)}
        </Badge>
      </div>

      {/* 播放器主体 */}
      <div className="p-4 sm:p-5">
        <audio ref={audioRef} src={audioUrl} preload="metadata" />

        {/* 进度条 */}
        <div className="mb-4">
          <Slider
            value={[progress]}
            onValueChange={handleSeek}
            max={100}
            step={0.1}
            className="w-full"
          />
          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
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
            >
              <RotateCcw className="w-4 h-4" />
            </Button>

            <Button
              onClick={togglePlay}
              size="icon"
              className="h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md"
              aria-label={isPlaying ? '暂停' : '播放'}
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => skipTime(10)}
              className="h-9 w-9 sm:h-10 sm:w-10"
              aria-label="前进10秒"
            >
              <RotateCw className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={changePlaybackRate}
              className="text-xs font-semibold tabular-nums h-8 px-2"
              aria-label="切换播放速度"
            >
              {playbackRate}x
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMute}
              className="h-9 w-9 hidden sm:flex"
              aria-label={muted ? '取消静音' : '静音'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
            <div className="hidden sm:block w-24">
              <Slider
                value={[muted ? 0 : volume * 100]}
                onValueChange={handleVolumeChange}
                max={100}
                step={1}
              />
            </div>
          </div>
        </div>

        {/* 移动端音量控制 */}
        <div className="flex items-center gap-2 mt-3 sm:hidden">
          <Button variant="ghost" size="icon" onClick={toggleMute} className="h-8 w-8">
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
          <Slider
            value={[muted ? 0 : volume * 100]}
            onValueChange={handleVolumeChange}
            max={100}
            step={1}
            className="flex-1"
          />
        </div>

        {/* 听力原文切换按钮 */}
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
          <a href={audioUrl} download className="inline-flex">
            <Button variant="ghost" size="sm" className="gap-1.5">
              <Download className="w-4 h-4" /> 下载音频
            </Button>
          </a>
          <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            <FileText className="w-3 h-3" />
            <span>支持循环播放</span>
          </div>
        </div>

        {/* 听力原文 */}
        {showTranscript && (
          <div className="mt-4 p-4 rounded-lg bg-muted/50 border border-dashed">
            <div className="flex items-center gap-1.5 mb-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <FileText className="w-3.5 h-3.5" />
              听力原文 TRANSCRIPT
            </div>
            <div className="text-sm leading-relaxed whitespace-pre-line max-h-80 overflow-y-auto custom-scrollbar pr-2">
              {transcript}
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
