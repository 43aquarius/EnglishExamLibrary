'use client'

import { create } from 'zustand'
import type { ExamPaper, ExamCategory, UserAnswer, View, Question } from './types'
import { buildExam } from './exam-data'
import { buildExamWithRealListening } from './nangua-integration'
import { addPracticeRecord } from './practice-records'
import { tickStudyActivity } from './study-tracker'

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
  // 听力练习工具开关（参照 NanguaEnglish practice 页）
  showQuestionStem: boolean        // 题干显隐（隐藏题干纯听音作答）
  showTranslation: boolean         // 中文翻译显隐
  showAnswerSentences: boolean      // 答案句下划线标识

  // 逐句精听状态
  intensiveExam: 'cet4' | 'cet6'
  intensiveMode: 'full' | 'keypoint' // 逐句精听 / 考点精听
  intensivePaperKey: string | null   // 当前素材 set key
  intensivePaperId: string | null    // 指定开始的大题（paperId）

  // 复盘中的记录（重看某次提交）
  reviewRecordId: string | null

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
  toggleQuestionStem: () => void
  toggleTranslation: () => void
  toggleAnswerSentences: () => void
  markSectionComplete: (id: string) => void
  submitExam: () => void
  exitExam: () => void

  // 新视图 Actions
  goToPdfLibrary: () => void
  goRank: () => void
  goIntensiveLibrary: (exam?: 'cet4' | 'cet6') => void
  startIntensive: (exam: 'cet4' | 'cet6', paperKey: string, mode: 'full' | 'keypoint', paperId?: string) => void
  setIntensiveMode: (mode: 'full' | 'keypoint') => void
  openRecordReview: (record: {
    id: string
    category: ExamCategory
    year: number
    season: 'June' | 'December'
    set: 1 | 2 | 3
    answers: Record<string, UserAnswer>
    writingAnswer: string
    translationAnswer: string
  }) => void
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
  showQuestionStem: true,
  showTranslation: false,
  showAnswerSentences: false,

  intensiveExam: 'cet4',
  intensiveMode: 'full',
  intensivePaperKey: null,
  intensivePaperId: null,

  reviewRecordId: null,

  completedSections: new Set(),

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
      reviewRecordId: null,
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
      reviewRecordId: null,
    })

    // 优先使用真实听力数据（NanguaEnglish）
    let exam: ExamPaper | null = null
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
      reviewRecordId: null,
    }),

  answerQuestion: (questionId, answer) => {
    tickStudyActivity()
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

  setWritingAnswer: (text) => {
    tickStudyActivity()
    set({ writingAnswer: text })
  },

  setTranslationAnswer: (text) => {
    tickStudyActivity()
    set({ translationAnswer: text })
  },

  setActiveSection: (s) => set({ activeSection: s }),

  toggleTranscript: (id) => {
    tickStudyActivity()
    set({
      showTranscript: {
        ...get().showTranscript,
        [id]: !get().showTranscript[id],
      },
    })
  },

  toggleQuestionStem: () => set({ showQuestionStem: !get().showQuestionStem }),
  toggleTranslation: () => {
    tickStudyActivity()
    set({ showTranslation: !get().showTranslation })
  },
  toggleAnswerSentences: () => set({ showAnswerSentences: !get().showAnswerSentences }),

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

    let correctCount = 0
    allQuestions.forEach((q) => {
      const ua = updatedAnswers[q.id]
      if (ua) {
        const isCorrect = ua.userAnswer === q.answer
        updatedAnswers[q.id] = { ...ua, isCorrect }
        if (isCorrect) correctCount++
      }
    })

    // 保存最近练习记录（仅正式作答，不复盘）
    if (!state.reviewRecordId) {
      try {
        const totalScore = allQuestions.reduce((s, q) => s + q.points, 0)
        const obtained = allQuestions.reduce((s, q) => {
          const ua = updatedAnswers[q.id]
          return s + (ua?.isCorrect ? q.points : 0)
        }, 0)
        addPracticeRecord({
          examId: exam.id,
          title: exam.title,
          category: exam.category,
          year: exam.year,
          season: exam.season,
          set: exam.setNumber,
          score: Math.round(obtained),
          totalScore: Math.round(totalScore),
          correctCount,
          totalCount: allQuestions.length,
          accuracy: allQuestions.length > 0 ? Math.round((correctCount / allQuestions.length) * 100) : 0,
          durationSec: state.startTime ? Math.round((Date.now() - state.startTime) / 1000) : 0,
          answers: updatedAnswers,
          writingAnswer: state.writingAnswer,
          translationAnswer: state.translationAnswer,
        })
      } catch (e) {
        console.error('Failed to save practice record:', e)
      }
    }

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
      reviewRecordId: null,
    }),

  // ============ 新视图 ============

  goToPdfLibrary: () => set({ view: 'pdfLibrary' }),

  goRank: () => set({ view: 'rank' }),

  goIntensiveLibrary: (exam) =>
    set({
      view: 'intensiveLibrary',
      intensiveExam: exam || get().intensiveExam,
      intensivePaperKey: null,
      intensivePaperId: null,
    }),

  startIntensive: (exam, paperKey, mode, paperId) => {
    tickStudyActivity()
    set({
      view: 'intensive',
      intensiveExam: exam,
      intensivePaperKey: paperKey,
      intensivePaperId: paperId || null,
      intensiveMode: mode,
    })
  },

  setIntensiveMode: (mode) => set({ intensiveMode: mode }),

  openRecordReview: async (record) => {
    // 重新构建同一套试卷，再恢复作答快照
    set({
      view: 'exam',
      selectedCategory: record.category,
      selectedYear: record.year,
      selectedSeason: record.season,
      selectedSet: record.set,
      currentExam: null,
      answers: {},
      writingAnswer: '',
      translationAnswer: '',
      submitted: false,
      reviewRecordId: record.id,
    })

    let exam: ExamPaper | null = null
    try {
      exam = await buildExamWithRealListening(record.category, record.year, record.season, record.set)
    } catch {
      exam = null
    }
    if (!exam) {
      exam = buildExam(record.category, record.year, record.season, record.set)
    }

    set({
      currentExam: exam,
      answers: record.answers || {},
      writingAnswer: record.writingAnswer || '',
      translationAnswer: record.translationAnswer || '',
      submitted: true,
      view: 'result',
    })
  },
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
