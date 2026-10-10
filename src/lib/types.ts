// 英语考试类型
export type ExamCategory = 'cet4' | 'cet6' | 'kaoyan'

// 题型
export type QuestionType =
  | 'listening'      // 听力选择题
  | 'reading'        // 阅读选择题
  | 'bankedCloze'    // 选词填空
  | 'matching'       // 长篇阅读匹配
  | 'translation'    // 翻译
  | 'writing'        // 写作

// 选择题选项
export interface ChoiceOption {
  key: string   // A / B / C / D
  text: string
}

// 单道题目
export interface Question {
  id: string
  type: QuestionType
  number: number             // 题号
  stem: string               // 题干
  options?: ChoiceOption[]   // 选择题选项
  answer: string             // 正确答案
  explanation?: string       // 解析
  points: number             // 分值
}

// 听力段落（含原文 + 音频）
export interface ListeningPassage {
  id: string
  title: string
  audioUrl: string                 // 音频文件URL
  transcript: string               // 听力原文
  durationSec: number              // 时长（秒）
  questions: Question[]            // 该段听力对应的题目
}

// 阅读段落
export interface ReadingPassage {
  id: string
  title: string
  passage: string
  questions: Question[]
}

// 选词填空题
export interface BankedClozeSection {
  id: string
  passage: string                 // 含空格的文段，空格用 {{n}} 标记
  wordBank: string[]              // 备选词库
  questions: Question[]           // 每空一题
}

// 长篇阅读匹配题
export interface MatchingSection {
  id: string
  passage: string                 // 长篇文章
  statements: Question[]          // 10个句子，匹配段落
  paragraphLabels: string[]       // 段落标签 i, ii, iii...
}

// 翻译题
export interface TranslationSection {
  id: string
  sourceText: string              // 中文原文
  referenceAnswer: string         // 参考译文
  keyPoints: string[]             // 关键翻译点
}

// 写作题
export interface WritingSection {
  id: string
  prompt: string                  // 题目要求
  outline?: string                // 提纲
  referenceAnswer: string         // 范文
  wordLimit: number               // 字数要求
}

// 完整套真题
export interface ExamPaper {
  id: string
  category: ExamCategory
  year: number
  season: 'June' | 'December'     // 6月/12月
  title: string
  totalScore: number
  durationMin: number             // 考试时长（分钟）

  listening: ListeningPassage[]
  reading: ReadingPassage[]
  bankedCloze?: BankedClozeSection
  matching?: MatchingSection
  translation: TranslationSection
  writing: WritingSection
}

// 用户作答记录
export interface UserAnswer {
  questionId: string
  userAnswer: string
  isCorrect?: boolean
}

// 视图状态
export type View = 'home' | 'yearList' | 'exam' | 'result'
