// 英语考试类型
export type ExamCategory = 'cet4' | 'cet6' | 'kaoyan1' | 'kaoyan2'

// 题型
export type QuestionType =
  | 'listening'
  | 'reading'
  | 'bankedCloze'
  | 'matching'
  | 'translation'
  | 'writing'

// 选择题选项
export interface ChoiceOption {
  key: string
  text: string
}

// 单道题目
export interface Question {
  id: string
  type: QuestionType
  number: number
  stem: string
  options?: ChoiceOption[]
  answer: string
  explanation?: string
  points: number
}

// 听力段落
export interface ListeningPassage {
  id: string
  title: string
  audioUrl: string
  transcript: string
  durationSec: number
  questions: Question[]
}

// 阅读段落
export interface ReadingPassage {
  id: string
  title: string
  passage: string
  questions: Question[]
}

// 选词填空
export interface BankedClozeSection {
  id: string
  passage: string
  wordBank: string[]
  questions: Question[]
}

// 长篇阅读匹配
export interface MatchingSection {
  id: string
  passage: string
  questions: Question[]
  paragraphLabels: string[]
}

// 翻译题
export interface TranslationSection {
  id: string
  sourceText: string
  referenceAnswer: string
  keyPoints: string[]
}

// 写作题
export interface WritingSection {
  id: string
  prompt: string
  outline?: string
  referenceAnswer: string
  wordLimit: number
}

// 完整套真题
export interface ExamPaper {
  id: string
  category: ExamCategory
  year: number
  season: 'June' | 'December' // 6月/12月 (考研只有 December)
  setNumber: 1 | 2 | 3 // 第几套 (2018+ 四六级有3套；早期1套；考研只有1套)
  title: string
  totalScore: number
  durationMin: number

  listening: ListeningPassage[]
  reading: ReadingPassage[]
  bankedCloze?: BankedClozeSection
  matching?: MatchingSection
  translation: TranslationSection
  writing: WritingSection
}

// 用户作答
export interface UserAnswer {
  questionId: string
  userAnswer: string
  isCorrect?: boolean
}

// 视图状态
export type View = 'home' | 'yearList' | 'exam' | 'result'

// 考试分类元信息
export interface CategoryMeta {
  id: ExamCategory
  title: string
  shortTitle: string
  subtitle: string
  description: string
  difficulty: '基础' | '进阶' | '高级' | '专业'
  tags: string[]
  prerequisites: ExamCategory[]  // 前置建议
  startYear: number  // 真题起始年份
  accent: string  // 强调色 tailwind class
  bgGradient: string
}
