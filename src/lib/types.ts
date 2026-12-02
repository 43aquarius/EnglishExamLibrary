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

// 听力逐句时间戳（精确到 0.01 秒，来自 NanguaEnglish 对齐数据）
export interface TranscriptSentence {
  en: string
  cn?: string
  start?: number
  end?: number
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
  stemZh?: string              // 题干中文翻译
  optionsZh?: string[]         // 选项中文翻译
  audioStart?: number          // 该题在音频中出现的时间点（秒）
  answerSentenceIndices?: number[]  // 答案句在原文句子中的索引
}

// 听力段落
export interface ListeningPassage {
  id: string
  title: string
  audioUrl: string             // 真实音频 URL
  transcript: string           // 听力原文（含换行段落，兼容旧渲染）
  durationSec: number
  questions: Question[]
  vocabulary: VocabularyItem[]     // 好词
  goodSentences: GoodSentence[]    // 好句
  sentences?: TranscriptSentence[]  // 逐句时间戳（用于同步高亮/点击跳转/逐句精听）
  category?: 'news' | 'conversation' | 'passage' | 'lecture'   // 题型分类
  categoryName?: string           // 题型中文名
  paperKey?: string                // 对应 nangua-data 的 set key（转精听用）
  paperId?: string                  // nangua 原始 paperId（转精听定位到该大题）
  /** 本篇在整段 Section 音频中的播放窗口（绝对秒）；一个 Section 拆成多篇时使用 */
  rangeStart?: number
  rangeEnd?: number
  /** 本篇是 Section 中的第几篇 / 共几篇（如 Conversation One = 1 / 2） */
  pieceIndex?: number
  pieceCount?: number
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

  /**
   * 数据来源：
   * - real    = 听力为该年该套真题原卷（真实音频 + 逐句原文）；笔试部分为专项题库，非本年真题
   * - written = 笔试专项训练（阅读/选词/匹配/翻译/写作均来自专项题库，按组轮换，不对应某年真题）
   */
  practiceKind?: 'real' | 'written'
  /** 笔试专项训练的组号，仅 practiceKind=written */
  variant?: number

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
export type View =
  | 'home'
  | 'yearList'
  | 'exam'
  | 'result'
  | 'pdfLibrary'      // 真题资料（PDF 库）
  | 'intensiveLibrary' // 逐句精听素材库
  | 'intensive'        // 逐句精听练习
  | 'rank'             // 学习双排行榜

// 逐句精听素材（从 NanguaEnglish 数据转换）
export interface IntensivePaper {
  key: string                  // set key，如 cet4-2016-December-s1
  paperId: string
  exam: 'cet4' | 'cet6'
  year: number
  season: 'June' | 'December'
  set: number
  category: 'news' | 'conversation' | 'passage' | 'lecture'
  categoryName: string
  title: string                // 2016 年 12 月 · 第 1 套
  duration: number
  audioUrl: string
  sentences: TranscriptSentence[]
  questions: Question[]
}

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
  /** 真题听力的起始年份（kaoyan 无听力真题时为 null） */
  startYear: number | null
  /** 真题听力覆盖范围说明，如 2016–2026 */
  listeningRange: string | null
  accent: string
  bgGradient: string
}
