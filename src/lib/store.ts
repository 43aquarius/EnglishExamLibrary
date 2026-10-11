'use client'

import { create } from 'zustand'
import type { ExamPaper, ExamCategory, UserAnswer, View, Question } from './types'
import { buildExam } from './exam-data'
import { buildExamWithRealListening } from './nangua-integration'

interface ExamState {
  view: View
  selectedCategory: ExamCategory | null
  selectedYear: number | null
  selectedSeason: 'June' | 'December' | null
  selectedSet: 1 | 2 | 3 | null
  currentExam: ExamPaper | null

  answers: Record<string, UserAnswer>
  writingAnswer: string
  translationAnswer: string
  startTime: number | null
  submitted: boolean

  activeSection: 'listening' | 'reading' | 'cloze' | 'matching' | 'translation' | 'writing'
  showTranscript: Record<string, boolean>

  // 阅读进度（章节滚动 >= 80% 视为完成）
  completedSections: Set<string>

  // Actions
  goHome: () => void
  selectCategory: (cat: ExamCategory) => void
  selectExam: (cat: ExamCategory, year: number, season: 'June' | 'December', setNum: 1 | 2 | 3) => void
  startExam: (exam: ExamPaper) => void
  answerQuestion: (questionId: string, answer: string) => void
  setWritingAnswer: (text: string) => void
  setTranslationAnswer: (text: string) => void
  setActiveSection: (s: ExamState['activeSection']) => void
  toggleTranscript: (id: string) => void
  markSectionComplete: (id: string) => void
  submitExam: () => void
  exitExam: () => void
}

export const useExamStore = create<ExamState>((set, get) => ({
  view: 'home',
  selectedCategory: null,
  selectedYear: null,
  selectedSeason: null,
  selectedSet: null,
  currentExam: null,
  answers: {},
  writingAnswer: '',
  translationAnswer: '',
  startTime: null,
  submitted: false,
  activeSection: 'listening',
  showTranscript: {},
  completedSections: new Set<string>(),

  goHome: () =>
    set({
      view: 'home',
      selectedCategory: null,
      selectedYear: null,
      selectedSeason: null,
      selectedSet: null,
      currentExam: null,
      answers: {},
      writingAnswer: '',
      translationAnswer: '',
      submitted: false,
      activeSection: 'listening',
      completedSections: new Set(),
    }),

  selectCategory: (cat) => set({ view: 'yearList', selectedCategory: cat }),

  selectExam: async (cat, year, season, setNum) => {
    // 考研英语无听力，初始 section 为 cloze
    const isKaoyan = cat === 'kaoyan1' || cat === 'kaoyan2'
    // 先设置为加载中状态
    set({
      view: 'exam',
      selectedCategory: cat,
      selectedYear: year,
      selectedSeason: season,
      selectedSet: setNum,
      currentExam: null,
      answers: {},
      writingAnswer: '',
      translationAnswer: '',
      startTime: Date.now(),
      submitted: false,
      activeSection: isKaoyan ? 'cloze' : 'listening',
      showTranscript: {},
      completedSections: new Set(),
    })

    // 优先使用真实听力数据（NanguaEnglish）
    let exam = null
    try {
      exam = await buildExamWithRealListening(cat, year, season, setNum)
    } catch (e) {
      console.error('Failed to load real listening data:', e)
    }
    if (!exam) {
      exam = buildExam(cat, year, season, setNum)
    }

    set({ currentExam: exam })
  },

  startExam: (exam) =>
    set({
      view: 'exam',
      currentExam: exam,
      answers: {},
      writingAnswer: '',
      translationAnswer: '',
      startTime: Date.now(),
      submitted: false,
      activeSection: 'listening',
      completedSections: new Set(),
    }),

  answerQuestion: (questionId, answer) => {
    const existing = get().answers[questionId]
    set({
      answers: {
        ...get().answers,
        [questionId]: {
          questionId,
          userAnswer: answer,
          isCorrect: existing?.isCorrect,
        },
      },
    })
  },

  setWritingAnswer: (text) => set({ writingAnswer: text }),
  setTranslationAnswer: (text) => set({ translationAnswer: text }),
  setActiveSection: (s) => set({ activeSection: s }),

  toggleTranscript: (id) =>
    set({
      showTranscript: {
        ...get().showTranscript,
        [id]: !get().showTranscript[id],
      },
    }),

  markSectionComplete: (id) => {
    const s = new Set(get().completedSections)
    s.add(id)
    set({ completedSections: s })
  },

  submitExam: () => {
    const state = get()
    const exam = state.currentExam
    if (!exam) return

    const updatedAnswers: Record<string, UserAnswer> = { ...state.answers }
    const allQuestions: Question[] = []
    exam.listening.forEach((p) => allQuestions.push(...p.questions))
    exam.reading.forEach((p) => allQuestions.push(...p.questions))
    if (exam.bankedCloze) allQuestions.push(...exam.bankedCloze.questions)
    if (exam.matching) allQuestions.push(...exam.matching.questions)

    allQuestions.forEach((q) => {
      const ua = updatedAnswers[q.id]
      if (ua) {
        updatedAnswers[q.id] = {
          ...ua,
          isCorrect: ua.userAnswer === q.answer,
        }
      }
    })

    set({ answers: updatedAnswers, submitted: true, view: 'result' })
  },

  exitExam: () =>
    set({
      view: 'home',
      currentExam: null,
      answers: {},
      writingAnswer: '',
      translationAnswer: '',
      submitted: false,
      activeSection: 'listening',
      completedSections: new Set(),
    }),
}))

// ============================================================
// 评分工具函数
// ============================================================
export function calculateScore(exam: ExamPaper, answers: Record<string, UserAnswer>): {
  totalScore: number
  listeningScore: number
  readingScore: number
  clozeScore: number
  matchingScore: number
  correctCount: number
  totalCount: number
} {
  let listeningScore = 0
  let readingScore = 0
  let clozeScore = 0
  let matchingScore = 0
  let correctCount = 0
  let totalCount = 0

  exam.listening.forEach((p) => {
    p.questions.forEach((q) => {
      totalCount++
      const ua = answers[q.id]
      if (ua && ua.isCorrect) {
        listeningScore += q.points
        correctCount++
      }
    })
  })

  exam.reading.forEach((p) => {
    p.questions.forEach((q) => {
      totalCount++
      const ua = answers[q.id]
      if (ua && ua.isCorrect) {
        readingScore += q.points
        correctCount++
      }
    })
  })

  if (exam.bankedCloze) {
    exam.bankedCloze.questions.forEach((q) => {
      totalCount++
      const ua = answers[q.id]
      if (ua && ua.isCorrect) {
        clozeScore += q.points
        correctCount++
      }
    })
  }

  if (exam.matching) {
    exam.matching.questions.forEach((q) => {
      totalCount++
      const ua = answers[q.id]
      if (ua && ua.isCorrect) {
        matchingScore += q.points
        correctCount++
      }
    })
  }

  return {
    totalScore: listeningScore + readingScore + clozeScore + matchingScore,
    listeningScore,
    readingScore,
    clozeScore,
    matchingScore,
    correctCount,
    totalCount,
  }
}
