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

// 好词分析
export interface VocabularyItem {
  word: string
  phonetic: string
  pos: string        // 词性 n./v./adj./adv.
  meaning: string    // 中文释义
  example: string    // 例句
}

// 好句分析
export interface GoodSentence {
  en: string         // 英文原句
  cn: string         // 中文翻译
  analysis: string   // 句型/语法分析
}

// 单道题目
export interface Question {
  id: string
  type: QuestionType
  number: number
  stem: string
  options?: ChoiceOption[]
  answer: string
  explanation: string          // 详细解析：答案依据 + 排除其他选项 + 关键词
  keywords?: string[]          // 关键词/考点
  points: number
}

// 听力段落
export interface ListeningPassage {
  id: string
  title: string
  audioUrl: string             // 真实音频 URL
  transcript: string           // 听力原文（含换行段落）
  durationSec: number
  questions: Question[]
  vocabulary: VocabularyItem[]     // 好词
  goodSentences: GoodSentence[]    // 好句
}

// 阅读段落
export interface ReadingPassage {
  id: string
  title: string
  passage: string
  questions: Question[]
  vocabulary: VocabularyItem[]
  goodSentences: GoodSentence[]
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
  season: 'June' | 'December'
  setNumber: 1 | 2 | 3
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
  prerequisites: ExamCategory[]
  startYear: number
  accent: string
  bgGradient: string
}
