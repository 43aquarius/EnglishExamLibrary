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
import { findGitHubAudio, parseLRC } from './github-audio-pool'

// 真实音频 CDN 基地址
// 2026 年真题音频在 bilibilitoy CDN（相对路径 audio/...）
// 2016-2025 年真题音频在 nanguaenglish.top（绝对路径 /static/...）
const AUDIO_BASE_BILIBILI = 'https://www.bilibilitoy.com/toy/NanguaEnglish/40626540251136-v23287'
const AUDIO_BASE_NANGUA = 'https://nanguaenglish.top'

// 根据 audioPath 格式返回完整 URL
function resolveAudioUrl(audioPath: string): string {
  if (!audioPath) return ''
  // 已经是完整 URL
  if (/^https?:\/\//.test(audioPath)) return audioPath
  // 绝对路径 /static/cet4/... → nanguaenglish.top
  if (audioPath.startsWith('/static/')) return `${AUDIO_BASE_NANGUA}${audioPath}`
  // 相对路径 audio/... → bilibilitoy CDN（2026 年真题）
  return `${AUDIO_BASE_BILIBILI}/${audioPath}`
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

// 把 NanguaPaper 转换为我们的 ListeningPassage
function convertPaper(paper: NanguaPaper, paperKey?: string): ListeningPassage {
  const questions: Question[] = paper.questions.map((q) => {
    // 中文翻译拼入解析（仅交卷后解析模式可见）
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
      id: `q-${q.num}`,
      type: 'listening' as const,
      number: q.num,
      stem: q.stem,  // 题干不附加中文
      options: q.options.map((text, j) => ({
        key: String.fromCharCode(65 + j),
        text,  // 选项不附加中文
      })),
      answer: q.answer,
      explanation,
      keywords: [],
      points: 7.1,
      stemZh: q.stemZh,
      optionsZh: q.optionsZh,
      audioStart: typeof q.start === 'number' ? q.start : undefined,
      answerSentenceIndices: q.answerSentenceIndices,
    }
  })

  // 规范化 sentences 为字符串数组（处理对象和字符串两种格式）
  const sentenceList: string[] = (paper.sentences || []).map((s) =>
    typeof s === 'string' ? s : s.en
  )
  // 拼接成段落式原文（每 3-4 句一段）
  const paragraphs: string[] = []
  for (let i = 0; i < sentenceList.length; i += 4) {
    paragraphs.push(sentenceList.slice(i, i + 4).join(' '))
  }
  const transcript = paragraphs.join('\n\n')

  // 从原文中提取"好词"（取较长的实义词）
  const vocab: VocabularyItem[] = []
  const allText = sentenceList.join(' ')
  const wordSet = new Set<string>()
  const matches = allText.match(/\b[a-zA-Z]{7,}\b/g) || []
  const stopWords = new Set(['because', 'should', 'would', 'could', 'about', 'before', 'after', 'through', 'between', 'against', 'without', 'something', 'nothing', 'anything', 'everything', 'however', 'although', 'another', 'themselves', 'researchers', 'research', 'Section'])
  for (const w of matches) {
    const lower = w.toLowerCase()
    if (!stopWords.has(lower)) wordSet.add(lower)
    if (wordSet.size >= 6) break
  }
  for (const w of wordSet) {
    const example = sentenceList.find((s) => s.toLowerCase().includes(w)) || ''
    vocab.push({
      word: w,
      phonetic: '',
      pos: '',
      meaning: '（请查阅词典）',
      example,
    })
    if (vocab.length >= 5) break
  }

  // 好句：取原文中较长的句子（跳过 "Section B" 之类的标记句）
  const goodSentences: GoodSentence[] = []
  const meaningful = sentenceList.filter((s) => s.length > 30)
  if (meaningful.length > 0) {
    goodSentences.push({
      en: meaningful[0],
      cn: '（请对照听力原文理解）',
      analysis: '注意句中的关键词汇和语法结构。',
    })
  }
  if (meaningful.length > 2) {
    goodSentences.push({
      en: meaningful[meaningful.length - 1],
      cn: '（请对照听力原文理解）',
      analysis: '注意结尾句的语气和总结作用。',
    })
  }

  // 保留逐句时间戳（精确到 0.01 秒），供同步高亮 / 点击跳转 / 逐句精听使用
  const sentences: TranscriptSentence[] = (paper.sentences || []).map((s) =>
    typeof s === 'string' ? { en: s } : { en: s.en, cn: s.cn, start: s.start, end: s.end }
  )

  return {
    id: paper.id,
    title: `${CATEGORY_TITLES[paper.category] || paper.categoryName}: ${paper.title}`,
    audioUrl: resolveAudioUrl(paper.audioPath),
    transcript,
    durationSec: Math.round(paper.duration || 300),
    questions,
    vocabulary: vocab,
    goodSentences,
    sentences,
    category: paper.category,
    categoryName: paper.categoryName,
    paperKey,
    paperId: paper.id,
  }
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

// 构建一套真题（异步加载真实听力数据）
export async function buildExamWithRealListening(
  category: ExamCategory,
  year: number,
  season: 'June' | 'December',
  setNumber: 1 | 2 | 3
): Promise<ExamPaper | null> {
  // 考研英语没有真实听力数据
  if (category === 'kaoyan1' || category === 'kaoyan2') return null

  const examKey = category as 'cet4' | 'cet6'

  // 尝试加载精确匹配的 set
  let papers = await loadSet(examKey, year, season, setNumber)

  // 找不到？尝试同年的任意 set
  if (!papers) {
    for (const s of [1, 2, 3] as const) {
      papers = await loadSet(examKey, year, season, s)
      if (papers) break
    }
  }
  // 找不到？尝试同年另一 season
  if (!papers) {
    const altSeason = season === 'June' ? 'December' : 'June'
    for (const s of [1, 2, 3] as const) {
      papers = await loadSet(examKey, year, altSeason, s)
      if (papers) break
    }
  }

  if (!papers || papers.length === 0) {
    // Nangua 数据不可用，尝试 GitHub 音频资源（2014-2015 早期年份）
    return buildExamWithGitHubAudio(category, year, season, setNumber)
  }

  // 按 category 排序
  const sortedPapers = [...papers].sort((a, b) => {
    return CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)
  })

  // 重新编号题目
  let qNum = 1
  const listeningPassages: ListeningPassage[] = []
  const setKey = `${examKey}-${year}-${season}-s${setNumber}`
  for (const paper of sortedPapers) {
    const adjustedPaper: NanguaPaper = {
      ...paper,
      questions: paper.questions.map((q) => ({ ...q, num: qNum++ })),
    }
    listeningPassages.push(convertPaper(adjustedPaper, setKey))
  }

  // 用模板填充阅读/选词/匹配/翻译/写作部分
  const templateExam = buildExam(category, year, season, setNumber)

  return {
    ...templateExam,
    id: `${category}-${year}-${season}-${setNumber}-real`,
    title: `${categoryMeta[category].title} ${year}年${season === 'June' ? '6' : '12'}月真题（第${setNumber}套）· 真实听力`,
    listening: listeningPassages,
  }
}

// 使用 GitHub 音频资源构建真题（2014-2015 早期年份回退方案）
async function buildExamWithGitHubAudio(
  category: ExamCategory,
  year: number,
  season: 'June' | 'December',
  setNumber: 1 | 2 | 3
): Promise<ExamPaper | null> {
  if (category === 'kaoyan1' || category === 'kaoyan2') return null

  const examKey = category as 'cet4' | 'cet6'
  const ghResource = findGitHubAudio(examKey, year, season, setNumber)
  if (!ghResource) return null

  // 获取模板真题（用于阅读/选词/翻译/写作等部分）
  const templateExam = buildExam(category, year, season, setNumber)

  // 尝试加载 LRC 原文（如果有）
  let transcript = '（听力原文加载中...）'
  if (ghResource.lrcUrl) {
    try {
      const res = await fetch(ghResource.lrcUrl)
      if (res.ok) {
        const lrc = await res.text()
        transcript = parseLRC(lrc)
      }
    } catch {
      transcript = '（听力原文暂不可用，请直接收听音频）'
    }
  } else {
    transcript = '（本套真题为早期年份，听力原文暂不可用，请直接收听音频练习）'
  }

  // 把整卷音频作为一个 listening passage
  // 题目用模板中听力部分的第一段题目（简化处理）
  const templateListening = templateExam.listening[0]
  const listeningPassage: ListeningPassage = {
    id: `gh-${examKey}-${year}-${season}-s${setNumber}`,
    title: `${categoryMeta[category].shortTitle} ${year}年${season === 'June' ? '6' : '12'}月 真题听力（完整版）`,
    audioUrl: ghResource.audioUrl,
    transcript,
    durationSec: 1800, // 整卷听力约 30 分钟
    questions: templateListening?.questions || [],
    vocabulary: templateListening?.vocabulary || [],
    goodSentences: templateListening?.goodSentences || [],
  }

  return {
    ...templateExam,
    id: `${category}-${year}-${season}-${setNumber}-github`,
    title: `${categoryMeta[category].title} ${year}年${season === 'June' ? '6' : '12'}月真题（第${setNumber}套）· GitHub 真实音频`,
    listening: [listeningPassage],
  }
}

// 同步检查是否有真实数据（基于 index.json 预加载）
interface NanguaIndexEntry {
  exam: string
  year: number
  season: string
  set: number
  categories?: string[]
  paperCount?: number
}
let indexCache: NanguaIndexEntry[] | null = null

export async function getRealDataStats(): Promise<{
  totalSets: number
  cet4Sets: number
  cet6Sets: number
  yearRange: string
}> {
  if (!indexCache) {
    try {
      const res = await fetch('/nangua-data/index.json')
      if (res.ok) indexCache = await res.json()
    } catch {
      indexCache = []
    }
  }
  const sets = indexCache || []
  const years = sets.map((s) => s.year)
  return {
    totalSets: sets.length,
    cet4Sets: sets.filter((s) => s.exam === 'cet4').length,
    cet6Sets: sets.filter((s) => s.exam === 'cet6').length,
    yearRange: years.length > 0 ? `${Math.min(...years)}-${Math.max(...years)}` : 'N/A',
  }
}

// 同步检查（基于已加载的 index）
export function hasRealListeningSync(
  category: ExamCategory,
  year: number,
  season: 'June' | 'December'
): boolean {
  if (category === 'kaoyan1' || category === 'kaoyan2') return false
  if (!indexCache) return true // 还没加载 index 时乐观返回 true
  const examKey = category as 'cet4' | 'cet6'
  return indexCache.some((s) => s.exam === examKey && s.year === year && s.season === season)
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

// 精听素材库列表（基于 index.json）
export interface IntensiveSetInfo {
  key: string
  exam: 'cet4' | 'cet6'
  year: number
  season: 'June' | 'December'
  set: 1 | 2 | 3
  categories: string[]
  paperCount: number
}

export async function listIntensiveSets(): Promise<IntensiveSetInfo[]> {
  if (!indexCache) {
    try {
      const res = await fetch('/nangua-data/index.json')
      if (res.ok) indexCache = await res.json()
    } catch {
      indexCache = []
    }
  }
  return (indexCache || []).map((s) => ({
    key: `${s.exam}-${s.year}-${s.season}-s${s.set}`,
    exam: s.exam as 'cet4' | 'cet6',
    year: s.year,
    season: s.season as 'June' | 'December',
    set: s.set as 1 | 2 | 3,
    categories: s.categories || [],
    paperCount: s.paperCount || 3,
  }))
}
