'use client'

// 学习时长统计（本地）
// - 有效学习秒数按天记录：听音频播放期间 + 逐句精听 / 答题交互
// - 达标天数：单日有效学习 >= 5 分钟即记为达标
// - 供首页「学习双排行榜」入口与排行榜页使用

const STORAGE_KEY = 'eel-study-stats-v1'
const QUALIFY_SECONDS = 5 * 60 // 单日达标阈值：5 分钟
const IDLE_TIMEOUT_MS = 45 * 1000 // 45 秒无交互则停止计时

export interface StudyStats {
  days: Record<string, number> // 'YYYY-MM-DD' -> 有效学习秒数
}

interface TrackerState {
  lastActivityAt: number
  ticking: boolean
  timer: ReturnType<typeof setInterval> | null
  stats: StudyStats
  listeners: Set<() => void>
}

// SSR / 测试环境保护
const isBrowser = typeof window !== 'undefined'

function todayKey(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function loadStats(): StudyStats {
  if (!isBrowser) return { days: {} }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as StudyStats
      if (parsed && typeof parsed.days === 'object') return parsed
    }
  } catch {
    /* ignore */
  }
  return { days: {} }
}

function saveStats(stats: StudyStats) {
  if (!isBrowser) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
  } catch {
    /* ignore */
  }
}

const state: TrackerState = {
  lastActivityAt: 0,
  ticking: false,
  timer: null,
  stats: { days: {} },
  listeners: new Set(),
}

function ensureLoaded() {
  if (!state.ticking && Object.keys(state.stats.days).length === 0) {
    state.stats = loadStats()
  }
}

function addSeconds(sec: number) {
  ensureLoaded()
  const key = todayKey()
  state.stats.days[key] = (state.stats.days[key] || 0) + sec
  saveStats(state.stats)
  notify()
}

function notify() {
  state.listeners.forEach((fn) => fn())
}

function startTicker() {
  if (state.ticking) return
  state.ticking = true
  state.timer = setInterval(() => {
    // 活跃窗口内每秒记 1 秒有效学习
    if (Date.now() - state.lastActivityAt < IDLE_TIMEOUT_MS) {
      addSeconds(1)
    } else {
      stopTicker()
    }
  }, 1000)
}

function stopTicker() {
  if (state.timer) clearInterval(state.timer)
  state.timer = null
  state.ticking = false
}

/**
 * 记录一次学习活动（音频播放中、答题、精听打字等都会调用）。
 * 每次调用刷新活跃时间戳并确保心跳计时器运行。
 */
export function tickStudyActivity() {
  if (!isBrowser) return
  state.lastActivityAt = Date.now()
  if (document.hidden) return
  startTicker()
}

export interface StudySummary {
  todaySeconds: number
  todayMinutes: number
  totalSeconds: number
  practicedDays: number // 有学习记录的天数
  qualifiedDays: number // 达标天数（>= 5 分钟）
  todayQualified: boolean
  recent7: Array<{ date: string; minutes: number }> // 最近 7 天（含今天）
}

export function getStudySummary(): StudySummary {
  ensureLoaded()
  const now = new Date()
  const key = todayKey(now)
  const todaySeconds = Math.round(state.stats.days[key] || 0)

  const recent7: Array<{ date: string; minutes: number }> = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(now.getDate() - i)
    const k = todayKey(d)
    recent7.push({ date: k, minutes: Math.round((state.stats.days[k] || 0) / 60) })
  }

  const entries = Object.entries(state.stats.days).filter(([, v]) => v > 0)
  const totalSeconds = Math.round(entries.reduce((s, [, v]) => s + v, 0))
  const qualifiedDays = entries.filter(([, v]) => v >= QUALIFY_SECONDS).length

  return {
    todaySeconds,
    todayMinutes: Math.round(todaySeconds / 60),
    totalSeconds,
    practicedDays: entries.length,
    qualifiedDays,
    todayQualified: todaySeconds >= QUALIFY_SECONDS,
    recent7,
  }
}

export function subscribeStudyStats(fn: () => void): () => void {
  state.listeners.add(fn)
  return () => state.listeners.delete(fn)
}

// 隐藏页面时暂停心跳
if (isBrowser) {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTicker()
  })
}
