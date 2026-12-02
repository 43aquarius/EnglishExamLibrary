'use client'

// 最近练习记录（本地持久化）
// 每次交卷后保存一条记录，首页「最近练习」面板展示，支持「再练一次」「查看复盘」

import type { ExamCategory, UserAnswer } from './types'

const STORAGE_KEY = 'eel-recent-records-v1'
const MAX_RECORDS = 50

export interface PracticeRecord {
  id: string                  // recordId
  examId: string              // currentExam.id
  title: string               // 试卷标题
  category: ExamCategory
  year: number
  season: 'June' | 'December'
  set: 1 | 2 | 3
  /** 数据来源：real=真题听力原卷；written=笔试专项训练（旧记录默认视为 real） */
  practiceKind?: 'real' | 'written'
  /** 笔试专项训练组号，仅 practiceKind=written */
  variant?: number
  date: number                // 交卷时间戳
  score: number
  totalScore: number
  correctCount: number
  totalCount: number
  accuracy: number            // 0-100
  durationSec: number         // 用时（秒）
  // 复盘数据快照
  answers: Record<string, UserAnswer>
  writingAnswer: string
  translationAnswer: string
}

const isBrowser = typeof window !== 'undefined'

function load(): PracticeRecord[] {
  if (!isBrowser) return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as PracticeRecord[]
    }
  } catch {
    /* ignore */
  }
  return []
}

function save(records: PracticeRecord[]) {
  if (!isBrowser) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, MAX_RECORDS)))
  } catch {
    /* ignore */
  }
}

export function addPracticeRecord(record: Omit<PracticeRecord, 'id' | 'date'> & { date?: number }): PracticeRecord {
  const rec: PracticeRecord = {
    ...record,
    id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: record.date || Date.now(),
  }
  const records = [rec, ...load()].slice(0, MAX_RECORDS)
  save(records)
  return rec
}

export function getRecentRecords(): PracticeRecord[] {
  return load()
}

export function getRecentRecordsByCategory(category: ExamCategory): PracticeRecord[] {
  return load().filter((r) => r.category === category)
}

export function clearPracticeRecords() {
  if (!isBrowser) return
  localStorage.removeItem(STORAGE_KEY)
}

export function formatRecordDate(ts: number): string {
  const d = new Date(ts)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  return `${mm}-${dd} ${hh}:${mi}`
}
