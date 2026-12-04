// 整合 NanguaEnglish 真题数据到我们的题库系统
// 数据来源：Bilibili Toy "听力上分"（已解密，252 段真实听力）
// 按需从 /nangua-data/{key}.json 加载，避免客户端打包 6MB 数据

import type {
  ExamPaper,
  ExamCategory,
  ListeningPassage,
  Question,
  VocabularyItem,
  GoodSentence,
  TranscriptSentence,
  IntensivePaper,
} from './types'
import { categoryMeta, buildExam } from './exam-data'

// 真实音频 CDN 基地址
// 全部年份（2016-2026）的真题音频统一托管在 nanguaenglish.top/static/...，
// 路径形如 /static/cet6/cet6_2026_06_set1_long_dialogue.m4a。
// 数据源里 2026 年部分篇章写的是相对路径 audio/cet6-passage-202606-s2.m4a，
// 在 bilibilitoy CDN 上已 404，这里统一映射到 /static/ 的真实文件名。
// 音频源：默认走南瓜英语静态资源；如迁移到自建存储/对象存储，只需设置
// NEXT_PUBLIC_AUDIO_BASE_URL 覆盖（文件名保持 /static/cet4|cet6/... 结构即可）
const AUDIO_BASE_NANGUA = (process.env.NEXT_PUBLIC_AUDIO_BASE_URL || 'https://nanguaenglish.top').replace(/\/+$/, '')
const CATEGORY_FILE_WORD: Record<string, string> = {
  news: 'news',
  conversation: 'long_dialogue',
  passage: 'passage',
  lecture: 'lecture',
}

// 根据 audioPath 格式返回完整 URL
export function resolveAudioUrl(audioPath: string): string {
  if (!audioPath) return ''
  // 已经是完整 URL
  if (/^https?:\/\//.test(audioPath)) return audioPath
  // 绝对路径 /static/cet4/... → nanguaenglish.top
  if (audioPath.startsWith('/static/')) return `${AUDIO_BASE_NANGUA}${audioPath}`
  // 相对路径 audio/cet4-news-202606-s1.m4a → /static/cet4/cet4_2026_06_set1_news.m4a
  const m = audioPath.match(/^audio\/(cet[46])-(news|conversation|passage|lecture)-(\d{4})(\d{2})-s([123])\.m4a$/)
  if (m) {
    const [, exam, cat, yyyy, mm, setNo] = m
    return `${AUDIO_BASE_NANGUA}/static/${exam}/${exam}_${yyyy}_${mm}_set${setNo}_${CATEGORY_FILE_WORD[cat]}.m4a`
  }
  return ''
}

interface NanguaQuestion {
  num: number
  stem: string
  options: string[]
  stemZh?: string
  optionsZh?: string[]
  answer: string
  analysis: string
  start?: number
  answerSentenceIndices?: number[]
}

interface NanguaSentence {
  en: string
  cn?: string
  start?: number
  end?: number
}

interface NanguaPaper {
  id: string
  exam: 'cet4' | 'cet6'
  scope: string
  category: 'news' | 'conversation' | 'passage' | 'lecture'
  categoryName: string
  title: string
  duration: number
  questions: NanguaQuestion[]
  sentences: NanguaSentence[] | string[]
  questionCount: number
  audioPath: string
}

const CATEGORY_ORDER: Array<'news' | 'conversation' | 'passage' | 'lecture'> = [
  'news', 'conversation', 'passage', 'lecture',
]

const CATEGORY_TITLES: Record<string, string> = {
  news: 'News Report',
  conversation: 'Long Conversation',
  passage: 'Passage',
  lecture: 'Lecture',
}

// ============================================================
// 把一个 Section（如「长对话」整段音频）拆成「Conversation One / Two …」这样的单篇
// 依据：原文中的篇章标题句（Conversation One / Passage Two / Recording Three …）
//      以及题目提示句（Questions 16 to 18 are based on …）
// 拆分后每篇拥有独立的音频时间窗口、原文与题目，页面上「一篇一个区域」。
// ============================================================
export interface ListeningPiece {
  index: number          // 1-based
  labelEn: string        // Conversation One
  labelZh: string        // 长对话 1
  sentenceStart: number  // sentences 数组下标（含标题句）
  sentenceEnd: number    // sentences 数组下标（不含）
  qFrom: number          // 题号范围（含）
  qTo: number
  start: number          // 音频绝对时间（秒）
  end: number
}

const PIECE_HEADER_RE = /^(news\s*reports?|conversations?|passages?|recordings?|lectures?|talks?)\s+(one|two|three|four|five|six|i|ii|iii|iv|v|vi|1|2|3|4|5|6)\s*[:：.]?\s*$/i
const Q_CUE_RE = /^questions?\s+(\d+)(?:\s*(?:to|and|&|-|–|—|~|～)\s*(\d+)|\s+(\d+))?\s+(?:are\s+|is\s+)?based\s+on/i
const Q_LINE_RE = /^question\s+(\d+)\b/i
const WORD_TO_NUM: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6,
  '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6,
}
const PIECE_ZH: Record<string, string> = {
  news: '新闻报道', conversation: '长对话', passage: '听力篇章', lecture: '讲座',
}
const PIECE_EN: Record<string, string[]> = {
  news: ['News Report', '新闻报道'], conversation: ['Conversation', '长对话'], passage: ['Passage', '听力篇章'], lecture: ['Recording', '讲座'],
}
const NUM_WORD = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']

type NormalizedSentence = { en: string; cn?: string; start?: number; end?: number }

function normalizeSentences(sentences: Array<NanguaSentence | string> | undefined): NormalizedSentence[] {
  return (sentences || []).map((s) => (typeof s === 'string' ? { en: s } : { en: s.en, cn: s.cn, start: s.start, end: s.end }))
}

/**
 * 识别一个 Section 内的单篇（返回空数组表示无法拆分，调用方按整段处理）
 *
 * 数据源里的原文并不统一：有的带「Conversation One / Passage 2 / Recording Three.」标题句，有的缺标题；
 * 题目提示句也有「Questions 16 to 18 / 16—18 / 16~18 / Question 3 and 4 / Questions 12 15」等多种写法。
 * 因此这里以题目提示句为主、标题句为辅来确定每篇的句子范围，再按题目的音频时间戳把题目归到对应篇。
 */
export function detectListeningPieces(paper: Pick<NanguaPaper, 'sentences' | 'duration' | 'questions' | 'category'>): ListeningPiece[] {
  const sents = normalizeSentences(paper.sentences)
  const duration = paper.duration || 0
  if (sents.length === 0) return []

  const headers: Array<{ idx: number; n: number }> = []
  sents.forEach((s, i) => {
    const m = s.en.trim().match(PIECE_HEADER_RE)
    if (m) headers.push({ idx: i, n: WORD_TO_NUM[m[2].toLowerCase()] || headers.length + 1 })
  })

  const cues: Array<{ idx: number; from: number; to: number }> = []
  sents.forEach((s, i) => {
    const m = s.en.trim().match(Q_CUE_RE)
    if (m) {
      const a = Number(m[1])
      const b = m[2] ? Number(m[2]) : m[3] ? Number(m[3]) : a
      cues.push({ idx: i, from: Math.min(a, b), to: Math.max(a, b) })
    }
  })

  // 确定每篇的句子起点下标
  const starts: Array<{ idx: number; headerN?: number }> = []
  if (cues.length >= 2) {
    // 以提示句为主：第 k 篇从「上一篇最后一道题之后」或「本篇标题句」开始
    let prevEnd = 0
    cues.forEach((c, k) => {
      const header = headers.find((h) => h.idx >= prevEnd && h.idx < c.idx)
      let idx = header ? header.idx : k === 0 ? 0 : prevEnd
      // 跳过 Section 说明句
      let guard = 0
      while (idx < c.idx && guard++ < 200 && !header && /^section\b/i.test(sents[idx].en.trim())) idx++
      idx = Math.min(idx, c.idx)
      starts.push({ idx, headerN: header?.n })
      // 下一篇的起点：本篇提示句之后的题目朗读句结束处
      let e = c.idx + 1
      guard = 0
      while (e < sents.length && guard++ < 200 && Q_LINE_RE.test(sents[e].en.trim())) e++
      prevEnd = Math.min(e, sents.length - 1)
    })
  } else if (headers.length >= 2) {
    headers.forEach((h) => starts.push({ idx: h.idx, headerN: h.n }))
  } else {
    return []
  }

  const piecesRaw: Array<{
    index: number; labelEn: string; labelZh: string; sentenceStart: number; sentenceEnd: number; startIdx: number; endIdx: number
  }> = []
  starts.forEach((s, i) => {
    const endIdx = i + 1 < starts.length ? starts[i + 1].idx : sents.length
    const labelN = s.headerN ?? i + 1
    const [en, zh] = PIECE_EN[paper.category] || [paper.category, paper.category]
    const headerText = sents[s.idx] ? sents[s.idx].en.trim() : ''
    piecesRaw.push({
      index: i + 1,
      labelEn: PIECE_HEADER_RE.test(headerText) ? headerText.replace(/[:：.]+$/, '') : `${en} ${NUM_WORD[labelN] || labelN}`,
      labelZh: `${zh} ${labelN}`,
      sentenceStart: s.idx,
      sentenceEnd: endIdx,
      startIdx: s.idx,
      endIdx,
    })
  })

  // 每篇的音频窗口
  const firstStart = (i: number) => sents[piecesRaw[i].startIdx]?.start
  const windows = piecesRaw.map((_, i) => {
    const start = firstStart(i)
    const nextStart = i + 1 < piecesRaw.length ? firstStart(i + 1) : undefined
    const firstQ = paper.questions[0]
    const s0 = typeof start === 'number' ? start : (typeof firstQ?.start === 'number' ? Math.max(0, firstQ.start - 30) : 0)
    const e0 = typeof nextStart === 'number' ? nextStart : (duration > s0 ? duration : s0 + 1)
    return { start: s0, end: e0 }
  })

  // 题目归属：优先按题目音频时间戳落入窗口，其次按提示句题号范围
  const assigned = new Map<number, number>() // question num -> piece index
  paper.questions.forEach((q) => {
    if (typeof q.start === 'number') {
      const pi = windows.findIndex((w) => q.start! >= w.start && q.start! < w.end)
      if (pi >= 0) assigned.set(q.num, pi)
    }
  })
  cues.forEach((c) => {
    // 提示句属于哪一篇：提示句下标落在该篇句子范围内
    const pi = piecesRaw.findIndex((p) => c.idx >= p.startIdx && c.idx < p.endIdx)
    if (pi < 0) return
    for (let n = c.from; n <= c.to; n++) if (!assigned.has(n)) assigned.set(n, pi)
  })
  // 仍未归属的题目：按题号顺序放入题号最接近的篇
  paper.questions.forEach((q) => {
    if (assigned.has(q.num)) return
    const nums = [...assigned.entries()].sort((a, b) => Math.abs(a[0] - q.num) - Math.abs(b[0] - q.num))
    assigned.set(q.num, nums.length ? nums[0][1] : 0)
  })

  const pieces: ListeningPiece[] = piecesRaw.map((p, i) => {
    const nums = paper.questions.filter((q) => assigned.get(q.num) === i).map((q) => q.num).sort((a, b) => a - b)
    return {
      index: i + 1,
      labelEn: p.labelEn,
      labelZh: p.labelZh,
      sentenceStart: p.sentenceStart,
      sentenceEnd: p.sentenceEnd,
      qFrom: nums.length ? nums[0] : 0,
      qTo: nums.length ? nums[nums.length - 1] : -1,
      start: windows[i].start,
      end: windows[i].end,
    }
  })
  // 去掉没有题目的片段，并保证窗口单调
  const kept = pieces.filter((p) => p.qTo >= p.qFrom)
  for (let i = 0; i < kept.length; i++) {
    if (i + 1 < kept.length && kept[i].end > kept[i + 1].start) kept[i].end = kept[i + 1].start
    if (kept[i].end <= kept[i].start) kept[i].end = kept[i].start + 1
  }
  return kept.length >= 2 ? kept : []
}

/** 从原文句子中提取「好词」 */
function extractVocabulary(sentenceList: string[]): VocabularyItem[] {
  const vocab: VocabularyItem[] = []
  const allText = sentenceList.join(' ')
  const wordSet = new Set<string>()
  const matches = allText.match(/\b[a-zA-Z]{7,}\b/g) || []
  const stopWords = new Set(['because', 'should', 'would', 'could', 'about', 'before', 'after', 'through', 'between', 'against', 'without', 'something', 'nothing', 'anything', 'everything', 'however', 'although', 'another', 'themselves', 'researchers', 'research', 'Section', 'Questions', 'questions', 'recording', 'passage', 'conversation', 'according'])
  for (const w of matches) {
    const lower = w.toLowerCase()
    if (!stopWords.has(lower)) wordSet.add(lower)
    if (wordSet.size >= 6) break
  }
  for (const w of wordSet) {
    const example = sentenceList.find((s) => s.toLowerCase().includes(w)) || ''
    vocab.push({ word: w, phonetic: '', pos: '', meaning: '（请查阅词典）', example })
    if (vocab.length >= 5) break
  }
  return vocab
}

/** 从原文句子中提取「好句」 */
function extractGoodSentences(sentenceList: string[]): GoodSentence[] {
  const goodSentences: GoodSentence[] = []
  const meaningful = sentenceList.filter((s) => s.length > 30)
  if (meaningful.length > 0) {
    goodSentences.push({ en: meaningful[0], cn: '（请对照听力原文理解）', analysis: '注意句中的关键词汇和语法结构。' })
  }
  if (meaningful.length > 2) {
    goodSentences.push({ en: meaningful[meaningful.length - 1], cn: '（请对照听力原文理解）', analysis: '注意结尾句的语气和总结作用。' })
  }
  return goodSentences
}

/** 把题目转换为本站 Question（中文译文拼入解析，仅交卷后解析模式可见） */
function convertQuestion(q: NanguaQuestion, num: number): Question {
  const zhParts: string[] = []
  if (q.stemZh) zhParts.push(`题干译文：${q.stemZh}`)
  if (q.optionsZh && q.optionsZh.length > 0) {
    zhParts.push('选项译文：' + q.optionsZh.map((t, j) => `${String.fromCharCode(65 + j)}. ${t}`).join('  '))
  }
  const baseAnalysis = q.analysis || `【答案】${q.answer}。根据听力原文可以判断答案。`
  const explanation = zhParts.length > 0
    ? `${baseAnalysis}\n\n【中文翻译】\n${zhParts.join('\n')}`
    : baseAnalysis
  return {
    id: `q-${num}`,
    type: 'listening' as const,
    number: num,
    stem: q.stem,
    options: q.options.map((text, j) => ({ key: String.fromCharCode(65 + j), text })),
    answer: q.answer,
    explanation,
    keywords: [],
    points: 7.1,
    stemZh: q.stemZh,
    optionsZh: q.optionsZh,
    audioStart: typeof q.start === 'number' ? q.start : undefined,
    answerSentenceIndices: q.answerSentenceIndices,
  }
}

function joinParagraphs(sentenceList: string[]): string {
  const paragraphs: string[] = []
  for (let i = 0; i < sentenceList.length; i += 4) paragraphs.push(sentenceList.slice(i, i + 4).join(' '))
  return paragraphs.join('\n\n')
}

/**
 * 把一个 Section paper 转为 1..N 个 ListeningPassage：
 * - 能识别出 ≥2 个篇章标题（Conversation One/Two …）时，按篇拆分，每篇带独立音频窗口
 * - 否则整段作为一个 passage（旧行为）
 * questionNumbers: 本 paper 内题目的新编号（按原 num 顺序一一对应）
 */
function convertPaper(paper: NanguaPaper, paperKey?: string, nextQuestionNumber?: () => number): ListeningPassage[] {
  const sents = normalizeSentences(paper.sentences)
  const pieces = detectListeningPieces(paper)

  const base = {
    audioUrl: resolveAudioUrl(paper.audioPath),
    category: paper.category,
    paperKey,
    paperId: paper.id,
  }

  if (pieces.length < 2) {
    const sentenceList = sents.map((s) => s.en)
    const questions = paper.questions.map((q) => convertQuestion(q, nextQuestionNumber ? nextQuestionNumber() : q.num))
    return [{
      ...base,
      id: paper.id,
      title: `${CATEGORY_TITLES[paper.category] || paper.categoryName}: ${paper.title}`,
      categoryName: paper.categoryName,
      transcript: joinParagraphs(sentenceList),
      durationSec: Math.round(paper.duration || 300),
      questions,
      vocabulary: extractVocabulary(sentenceList),
      goodSentences: extractGoodSentences(sentenceList),
      sentences: sents,
    }]
  }

  return pieces.map((piece) => {
    const pieceSents = sents.slice(piece.sentenceStart, piece.sentenceEnd)
    const sentenceList = pieceSents.map((s) => s.en)
    const pieceQuestions = paper.questions
      .filter((q) => q.num >= piece.qFrom && q.num <= piece.qTo)
      .map((q) => convertQuestion(q, nextQuestionNumber ? nextQuestionNumber() : q.num))
    const len = Math.max(1, Math.round(piece.end - piece.start))
    return {
      ...base,
      id: `${paper.id}-p${piece.index}`,
      title: `${piece.labelZh} · ${piece.labelEn}`,
      categoryName: piece.labelZh,
      transcript: joinParagraphs(sentenceList),
      durationSec: len,
      questions: pieceQuestions,
      vocabulary: extractVocabulary(sentenceList),
      goodSentences: extractGoodSentences(sentenceList),
      sentences: pieceSents,
      rangeStart: piece.start,
      rangeEnd: piece.end,
      pieceIndex: piece.index,
      pieceCount: pieces.length,
    }
  })
}

// 缓存已加载的 sets
const setCache = new Map<string, NanguaPaper[]>()

// 异步加载某套真题的 papers
async function loadSet(exam: string, year: number, season: string, set: number): Promise<NanguaPaper[] | null> {
  const key = `${exam}-${year}-${season}-s${set}`
  if (setCache.has(key)) return setCache.get(key)!

  try {
    const res = await fetch(`/nangua-data/${key}.json`)
    if (!res.ok) return null
    const data = await res.json()
    const papers = data.papers as NanguaPaper[]
    setCache.set(key, papers)
    return papers
  } catch {
    return null
  }
}

// ============================================================
// 真题目录（index.json：78 套真实听力，2016-06 → 2026-06）
// 页面只展示这里真实存在的套题，不再按年份枚举生成「未来场次」
// ============================================================
export interface ListeningSetInfo {
  key: string                 // cet6-2026-June-s2
  exam: 'cet4' | 'cet6'
  year: number
  season: 'June' | 'December'
  set: 1 | 2 | 3
  paperCount: number          // 篇章数（完整为 3）
  questionCount: number       // 题目数（完整为 25）
  categories: string[]        // news / conversation / passage / lecture
  complete: boolean
}

let indexCache: ListeningSetInfo[] | null = null

async function loadIndex(): Promise<ListeningSetInfo[]> {
  if (indexCache) return indexCache
  try {
    const res = await fetch('/nangua-data/index.json')
    if (res.ok) {
      const raw = await res.json()
      indexCache = (raw as Array<Record<string, unknown>>).map((s) => ({
        key: String(s.key),
        exam: s.exam as 'cet4' | 'cet6',
        year: Number(s.year),
        season: s.season as 'June' | 'December',
        set: Number(s.set) as 1 | 2 | 3,
        paperCount: Number(s.paperCount || 0),
        questionCount: Number(s.questionCount || 0),
        categories: Array.isArray(s.categories) ? (s.categories as string[]) : [],
        complete: Boolean(s.complete),
      }))
      return indexCache
    }
  } catch {
    /* fallthrough */
  }
  indexCache = []
  return indexCache
}

export interface ListeningCatalogStats {
  totalSets: number
  cet4Sets: number
  cet6Sets: number
  totalPapers: number
  totalQuestions: number
  yearRange: string
}

export async function getListeningCatalogStats(): Promise<ListeningCatalogStats> {
  const sets = await loadIndex()
  const years = sets.map((s) => s.year)
  return {
    totalSets: sets.length,
    cet4Sets: sets.filter((s) => s.exam === 'cet4').length,
    cet6Sets: sets.filter((s) => s.exam === 'cet6').length,
    totalPapers: sets.reduce((n, s) => n + s.paperCount, 0),
    totalQuestions: sets.reduce((n, s) => n + s.questionCount, 0),
    yearRange: years.length > 0 ? `${Math.min(...years)}–${Math.max(...years)}` : '—',
  }
}

export function findListeningSet(exam: 'cet4' | 'cet6', year: number, season: 'June' | 'December', set: 1 | 2 | 3): ListeningSetInfo | null {
  if (!indexCache) return null
  return indexCache.find((s) => s.exam === exam && s.year === year && s.season === season && s.set === set) || null
}

// 同步判断某套题是否有真实听力数据（index 未加载时返回 null，表示未知）
export function hasRealListening(exam: 'cet4' | 'cet6', year: number, season: 'June' | 'December', set: 1 | 2 | 3): boolean | null {
  if (!indexCache) return null
  return !!findListeningSet(exam, year, season, set)
}

// 构建一套真题（只接受 index 中真实存在的套题，不做任何跨套/跨季回退，避免「标签与内容不符」）
export async function buildExamWithRealListening(
  category: ExamCategory,
  year: number,
  season: 'June' | 'December',
  setNumber: 1 | 2 | 3
): Promise<ExamPaper | null> {
  // 考研英语没有真实听力数据
  if (category === 'kaoyan1' || category === 'kaoyan2') return null

  const examKey = category as 'cet4' | 'cet6'
  await loadIndex()
  const info = findListeningSet(examKey, year, season, setNumber)
  if (!info) return null

  const papers = await loadSet(examKey, year, season, setNumber)
  if (!papers || papers.length === 0) return null

  // 按 category 排序
  const sortedPapers = [...papers].sort((a, b) => {
    return CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)
  })

  // 按题型顺序（新闻 → 长对话 → 篇章 → 讲座）逐篇展开，并跨篇连续编号题目
  let qNum = 1
  const nextQuestionNumber = () => qNum++
  const listeningPassages: ListeningPassage[] = []
  const setKey = `${examKey}-${year}-${season}-s${setNumber}`
  for (const paper of sortedPapers) {
    listeningPassages.push(...convertPaper(paper, setKey, nextQuestionNumber))
  }

  // 用专项题库填充阅读/选词/匹配/翻译/写作部分（非本年真题，页面会明确标注）
  const templateExam = buildExam(category, year, season, setNumber)

  return {
    ...templateExam,
    id: `${category}-${year}-${season}-${setNumber}-real`,
    title: `${categoryMeta[category].shortTitle} ${year}年${season === 'June' ? '6' : '12'}月真题 · 第${setNumber}套`,
    practiceKind: 'real',
    listening: listeningPassages,
  }
}

// ============================================================
// 逐句精听：直接加载一套题的原始 papers（含逐句时间戳）
// ============================================================

export async function loadIntensivePapers(
  exam: 'cet4' | 'cet6',
  year: number,
  season: 'June' | 'December',
  set: 1 | 2 | 3
): Promise<IntensivePaper[]> {
  const key = `${exam}-${year}-${season}-s${set}`
  const papers = await loadSet(exam, year, season, set)
  if (!papers) return []
  return papers.map((p, idx) => {
    const sentences: TranscriptSentence[] = (p.sentences || []).map((s) =>
      typeof s === 'string' ? { en: s } : { en: s.en, cn: s.cn, start: s.start, end: s.end }
    )
    const questions: Question[] = p.questions.map((q) => ({
      id: `iq-${key}-${idx}-${q.num}`,
      type: 'listening' as const,
      number: q.num,
      stem: q.stem,
      options: q.options.map((text, j) => ({ key: String.fromCharCode(65 + j), text })),
      answer: q.answer,
      explanation: q.analysis || '',
      points: 7.1,
      stemZh: q.stemZh,
      optionsZh: q.optionsZh,
      audioStart: typeof q.start === 'number' ? q.start : undefined,
      answerSentenceIndices: q.answerSentenceIndices,
    }))
    return {
      key,
      paperId: p.id,
      exam,
      year,
      season,
      set,
      category: p.category,
      categoryName: p.categoryName,
      title: p.title,
      duration: p.duration || 0,
      audioUrl: resolveAudioUrl(p.audioPath),
      sentences,
      questions,
    }
  })
}

// 精听素材库列表（基于 index.json，与真题目录同源）
export type IntensiveSetInfo = ListeningSetInfo

export async function listIntensiveSets(): Promise<IntensiveSetInfo[]> {
  return loadIndex()
}
