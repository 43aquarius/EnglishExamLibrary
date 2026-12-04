'use client'

import { create } from 'zustand'
import type { ExamPaper, ExamCategory, UserAnswer, View, Question } from './types'
import { buildWrittenPractice, type WrittenSectionKey } from './exam-data'
import { buildExamWithRealListening } from './nangua-integration'
import { addPracticeRecord } from './practice-records'
import { tickStudyActivity } from './study-tracker'

export type CatalogTab = 'listening' | 'written'

/** 「返回 / 退出」的目的地：始终回到进入当前页面的上一级，而不是一律回首页 */
export type BackTarget = 'home' | 'yearList' | 'intensiveLibrary' | 'rank'

interface ExamState {
  view: View
  selectedCategory: ExamCategory | null
  selectedYear: number | null
  selectedSeason: 'June' | 'December' | null
  selectedSet: 1 | 2 | 3 | null
  currentExam: ExamPaper | null
  /** 当前试卷的数据来源（真题听力 / 笔试专项），见 types.ExamPaper.practiceKind */
  practiceKind: 'real' | 'written'
  /** 真题加载失败提示（该套不存在或数据缺失） */
  examLoadError: string | null
  /** 题库页默认打开的标签 */
  catalogTab: CatalogTab
  /** 当前页面的上级页面；决定「退出 / 返回」回到哪里 */
  backTarget: BackTarget | null
  /** 试卷是从哪里进入的；即使浏览器后退/前进切换过视图也不会丢失 */
  examOrigin: BackTarget | null

  answers: Record<string, UserAnswer>
  writingAnswer: string
  translationAnswer: string
  startTime: number | null
  submitted: boolean

  activeSection: 'listening' | 'reading' | 'cloze' | 'matching' | 'translation' | 'writing'
  showTranscript: Record<string, boolean>
  // 听力练习工具开关（参照 NanguaEnglish practice 页）
  showQuestionStem: boolean        // 题干显隐（隐藏题干纯听音作答），默认隐藏
  showTranslation: boolean         // 中文翻译显隐
  showAnswerSentences: boolean      // 答案句下划线标识
  // 听力练习布局：单栏 / 左右 / 上下（参照 NanguaEnglish layout-switch）
  listeningLayout: 'single' | 'side' | 'stacked'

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
  selectCategory: (cat: ExamCategory, tab?: CatalogTab) => void
  selectExam: (cat: ExamCategory, year: number, season: 'June' | 'December', setNum: 1 | 2 | 3) => void
  /** 开始一组笔试专项训练（不含听力；可指定起始章节） */
  selectWrittenPractice: (cat: ExamCategory, group: number, section?: WrittenSectionKey) => void
  startExam: (exam: ExamPaper) => void
  answerQuestion: (questionId: string, answer: string) => void
  setWritingAnswer: (text: string) => void
  setTranslationAnswer: (text: string) => void
  setActiveSection: (s: ExamState['activeSection']) => void
  toggleTranscript: (id: string) => void
  toggleQuestionStem: () => void
  toggleTranslation: () => void
  toggleAnswerSentences: () => void
  setListeningLayout: (layout: 'single' | 'side' | 'stacked') => void
  markSectionComplete: (id: string) => void
  submitExam: () => void
  exitExam: () => void
  /** 逐级返回：回到 backTarget 指向的页面，并清理答题现场 */
  goBack: () => void
  /** 结果页「再做一次」：同一套卷重新作答，不跳回首页 */
  restartExam: () => void
  /** 浏览器前进/后退时恢复到指定视图（不重新入栈） */
  restoreView: (view: View) => void

  // 新视图 Actions
  goToPdfLibrary: () => void
  goRank: () => void
  setCatalogTab: (tab: CatalogTab) => void
  goIntensiveLibrary: (exam?: 'cet4' | 'cet6') => void
  startIntensive: (exam: 'cet4' | 'cet6', paperKey: string, mode: 'full' | 'keypoint', paperId?: string) => void
  setIntensiveMode: (mode: 'full' | 'keypoint') => void
  openRecordReview: (record: {
    id: string
    category: ExamCategory
    year: number
    season: 'June' | 'December'
    set: 1 | 2 | 3
    practiceKind?: 'real' | 'written'
    variant?: number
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
  practiceKind: 'real',
  examLoadError: null,
  catalogTab: 'listening',
  backTarget: null,
  examOrigin: null,

  answers: {},
  writingAnswer: '',
  translationAnswer: '',
  startTime: null,
  submitted: false,

  activeSection: 'listening',
  showTranscript: {},
  showQuestionStem: false,
  showTranslation: false,
  showAnswerSentences: false,
  listeningLayout: 'single',

  intensiveExam: 'cet4',
  intensiveMode: 'full',
  intensivePaperKey: null,
  intensivePaperId: null,

  reviewRecordId: null,

  completedSections: new Set(),

  goHome: () =>
    set({
      view: 'home',
      backTarget: null,
      examOrigin: null,
      selectedCategory: null,
      selectedYear: null,
      selectedSeason: null,
      selectedSet: null,
      currentExam: null,
      examLoadError: null,
      answers: {},
      writingAnswer: '',
      translationAnswer: '',
      submitted: false,
      activeSection: 'listening',
      completedSections: new Set(),
      reviewRecordId: null,
    }),

  selectCategory: (cat, tab = 'listening') =>
    set({ view: 'yearList', selectedCategory: cat, catalogTab: tab, backTarget: 'home' }),

  selectExam: async (cat, year, season, setNum) => {
    // 考研英语无听力，初始 section 为 cloze
    const isKaoyan = cat === 'kaoyan1' || cat === 'kaoyan2'
    // 记住从哪里进入：从题库目录进入就退回目录，从首页快捷入口进入就退回首页
    const origin: BackTarget = get().view === 'yearList' ? 'yearList' : 'home'
    // 先设置为加载中状态
    set({
      view: 'exam',
      backTarget: origin,
      examOrigin: origin,
      selectedCategory: cat,
      selectedYear: year,
      selectedSeason: season,
      selectedSet: setNum,
      currentExam: null,
      practiceKind: 'real',
      examLoadError: null,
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

    if (isKaoyan) {
      // 考研没有真题听力原卷，引导到笔试专项
      set({
        examLoadError: '考研英语暂无真题原卷数据，请使用「笔试专项训练」。',
        catalogTab: 'written',
      })
      return
    }

    // 只加载 index 中真实存在的套题；不存在则提示，不做任何替代回退
    let exam: ExamPaper | null = null
    try {
      exam = await buildExamWithRealListening(cat, year, season, setNum)
    } catch (e) {
      console.error('Failed to load real listening data:', e)
    }
    if (!exam) {
      set({
        examLoadError: `${year}年${season === 'June' ? '6' : '12'}月第${setNum}套暂无真题听力数据，请选择其他套题。`,
      })
      return
    }

    // 防止用户已切换到其他套题时被旧请求覆盖
    const s = get()
    if (s.view !== 'exam' || s.selectedYear !== year || s.selectedSeason !== season || s.selectedSet !== setNum) return
    set({ currentExam: exam, practiceKind: 'real' })
  },

  selectWrittenPractice: (cat, group, section) => {
    tickStudyActivity()
    const exam = buildWrittenPractice(cat, group)
    const origin: BackTarget = get().view === 'yearList' ? 'yearList' : 'home'
    const hasSection = (s: WrittenSectionKey) =>
      s === 'cloze' ? !!exam.bankedCloze
      : s === 'matching' ? !!exam.matching
      : s === 'reading' ? exam.reading.length > 0
      : s === 'translation' ? !!exam.translation
      : !!exam.writing
    const fallback: WrittenSectionKey = cat.startsWith('kaoyan') ? 'cloze' : 'reading'
    const start: WrittenSectionKey = section && hasSection(section) ? section : fallback
    set({
      view: 'exam',
      backTarget: origin,
      examOrigin: origin,
      selectedCategory: cat,
      selectedYear: null,
      selectedSeason: null,
      selectedSet: null,
      currentExam: exam,
      practiceKind: 'written',
      examLoadError: null,
      answers: {},
      writingAnswer: '',
      translationAnswer: '',
      startTime: Date.now(),
      submitted: false,
      activeSection: start,
      showTranscript: {},
      completedSections: new Set(),
      reviewRecordId: null,
    })
  },

  startExam: (exam) =>
    set({
      view: 'exam',
      backTarget: get().view === 'yearList' ? 'yearList' : 'home',
      examOrigin: get().view === 'yearList' ? 'yearList' : 'home',
      currentExam: exam,
      practiceKind: exam.practiceKind || 'real',
      examLoadError: null,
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
  setListeningLayout: (layout) => set({ listeningLayout: layout }),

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
          practiceKind: state.practiceKind,
          variant: exam.variant,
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

  exitExam: () => {
    const s = get()
    const target: BackTarget = s.examOrigin || s.backTarget || 'home'
    set({
      view: target,
      backTarget: target === 'home' ? null : 'home',
      examOrigin: null,
      currentExam: null,
      examLoadError: null,
      answers: {},
      writingAnswer: '',
      translationAnswer: '',
      submitted: false,
      activeSection: 'listening',
      completedSections: new Set(),
      reviewRecordId: null,
    })
  },

  goBack: () => get().exitExam(),

  restartExam: () => {
    const s = get()
    const exam = s.currentExam
    if (!exam) return
    set({
      view: 'exam',
      answers: {},
      writingAnswer: '',
      translationAnswer: '',
      startTime: Date.now(),
      submitted: false,
      activeSection: exam.category.startsWith('kaoyan') ? 'cloze' : 'listening',
      completedSections: new Set(),
      reviewRecordId: null,
      examLoadError: null,
    })
  },

  restoreView: (view) => {
    const s = get()
    // 浏览器回退到已关闭的试卷页时，回到它的上级页而不是空白页
    const next: View =
      (view === 'exam' || view === 'result') && !s.currentExam ? s.backTarget || 'home' : view
    set({
      view: next,
      backTarget:
        next === 'home' ? null : next === 'exam' || next === 'result' ? s.examOrigin || s.backTarget || 'home' : 'home',
    })
  },

  // ============ 新视图 ============

  goToPdfLibrary: () => set({ view: 'pdfLibrary', backTarget: 'home' }),

  goRank: () => set({ view: 'rank', backTarget: 'home' }),

  setCatalogTab: (tab) => set({ catalogTab: tab }),

  goIntensiveLibrary: (exam) =>
    set({
      view: 'intensiveLibrary',
      backTarget: 'home',
      intensiveExam: exam || get().intensiveExam,
      intensivePaperKey: null,
      intensivePaperId: null,
    }),

  startIntensive: (exam, paperKey, mode, paperId) => {
    tickStudyActivity()
    set({
      view: 'intensive',
      backTarget: 'intensiveLibrary',
      intensiveExam: exam,
      intensivePaperKey: paperKey,
      intensivePaperId: paperId || null,
      intensiveMode: mode,
    })
  },

  setIntensiveMode: (mode) => set({ intensiveMode: mode }),

  openRecordReview: async (record) => {
    // 从排行榜进入复盘时，返回应回到排行榜
    const origin: BackTarget = get().view === 'rank' ? 'rank' : 'home'
    // 重新构建同一套试卷，再恢复作答快照
    set({
      view: 'exam',
      backTarget: origin,
      examOrigin: origin,
      selectedCategory: record.category,
      selectedYear: record.year,
      selectedSeason: record.season,
      selectedSet: record.set,
      currentExam: null,
      examLoadError: null,
      practiceKind: record.practiceKind || 'real',
      answers: {},
      writingAnswer: '',
      translationAnswer: '',
      submitted: false,
      reviewRecordId: record.id,
    })

    let exam: ExamPaper | null = null
    if ((record.practiceKind || 'real') === 'written') {
      exam = buildWrittenPractice(record.category, record.variant || 1)
    } else {
      try {
        exam = await buildExamWithRealListening(record.category, record.year, record.season, record.set)
      } catch {
        exam = null
      }
    }
    if (!exam) {
      set({
        examLoadError: '该记录对应的试卷数据已不可用，无法复盘。',
        view: 'exam',
      })
      return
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
