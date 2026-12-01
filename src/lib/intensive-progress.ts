'use client'

// 逐句精听进度（本地持久化）
// 按 paperId 记录完成状态与最佳正确率，素材列表展示「练过」徽章

const STORAGE_KEY = 'eel-intensive-progress-v1'

export interface IntensiveProgress {
  paperId: string
  completed: boolean
  bestAccuracy: number   // 0-100，单词填写正确率
  attempts: number       // 练习次数
  lastAt: number
}

type ProgressMap = Record<string, IntensiveProgress>

const isBrowser = typeof window !== 'undefined'

function load(): ProgressMap {
  if (!isBrowser) return {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') return parsed as ProgressMap
    }
  } catch {
    /* ignore */
  }
  return {}
}

function save(map: ProgressMap) {
  if (!isBrowser) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
  } catch {
    /* ignore */
  }
}

export function getIntensiveProgress(paperId: string): IntensiveProgress | null {
  return load()[paperId] || null
}

export function getAllIntensiveProgress(): ProgressMap {
  return load()
}

/** 记录一次精听练习结果，保留历史最佳正确率 */
export function recordIntensiveAttempt(paperId: string, accuracy: number, completed: boolean) {
  const map = load()
  const prev = map[paperId]
  map[paperId] = {
    paperId,
    completed: prev?.completed || completed,
    bestAccuracy: Math.max(prev?.bestAccuracy || 0, Math.round(accuracy)),
    attempts: (prev?.attempts || 0) + 1,
    lastAt: Date.now(),
  }
  save(map)
}

/** 会话内升级已有进度（不增加尝试次数）：用于逐句练习中持续刷新最佳正确率 */
export function updateIntensiveProgress(paperId: string, accuracy: number, completed: boolean) {
  const map = load()
  const prev = map[paperId]
  map[paperId] = {
    paperId,
    completed: (prev?.completed) || completed,
    bestAccuracy: Math.max(prev?.bestAccuracy || 0, Math.round(accuracy)),
    attempts: prev?.attempts || 1,
    lastAt: Date.now(),
  }
  save(map)
}

export function clearIntensiveProgress() {
  if (!isBrowser) return
  localStorage.removeItem(STORAGE_KEY)
}
