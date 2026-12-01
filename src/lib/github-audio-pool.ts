// GitHub 上的四六级听力真题音频资源池
// 来源：
// 1. ecator/cet4-spark (2014-2015 CET4，含 LRC 字幕原文)
// 2. ecator/cet6-youdaoxuetang-whole (2014-2016 CET6，仅音频)
// 3. YoYo-CheckNow (2019-2022 CET4/CET6 第1套，CORS 全开)
//
// 通过 jsdelivr CDN 访问，CORS 全开，可直接 <audio> 引用

export interface GitHubAudioResource {
  exam: 'cet4' | 'cet6'
  year: number
  month: 6 | 9 | 12
  set: 1 | 2 | 3
  audioUrl: string       // jsdelivr CDN URL
  lrcUrl?: string        // LRC 字幕 URL（如果有）
  hasTranscript: boolean // 是否有听力原文
  source: string         // 来源标识
}

// jsdelivr CDN 基础路径
const JSDELIVR = 'https://cdn.jsdelivr.net/gh'

// ecator/cet4-spark: 2014-2015 CET4，含 LRC
const CET4_SPARK_BASE = `${JSDELIVR}/ecator/cet4-spark@master/12套真题音频`

// ecator/cet6-youdaoxuetang-whole: 2014-2016 CET6，仅音频
const CET6_YOUDAO_BASE = `${JSDELIVR}/ecator/cet6-youdaoxuetang-whole@master/六级真题听力音频`

// YoYo-CheckNow: 2019-2022 CET4/CET6 第1套，GitHub Pages CDN
const YOYO_PAGES = 'https://yoyo-checknow.github.io'

// 中文数字映射
const SET_CN: Record<number, string> = { 1: '一', 2: '二', 3: '三' }

// 构建资源列表
function buildResources(): GitHubAudioResource[] {
  const resources: GitHubAudioResource[] = []

  // ecator/cet4-spark: 2014-2015 CET4（每年6月+12月各3套）
  // 注意：2015年12月（二）的扩展名是大写 .MP3
  for (const year of [2014, 2015]) {
    for (const month of [6, 12] as const) {
      for (const set of [1, 2, 3] as const) {
        const setCn = SET_CN[set]
        const baseName = `${year}年${month}月四级真题（${setCn}）`
        // 2015年12月第2套是大写扩展名
        const ext = (year === 2015 && month === 12 && set === 2) ? '.MP3' : '.mp3'
        resources.push({
          exam: 'cet4',
          year,
          month,
          set,
          audioUrl: `${CET4_SPARK_BASE}/${baseName}${ext}`,
          lrcUrl: `${CET4_SPARK_BASE}/${baseName}.lrc`,
          hasTranscript: true,
          source: 'ecator/cet4-spark',
        })
      }
    }
  }

  // ecator/cet6-youdaoxuetang-whole: 2014-2016 CET6
  // 文件清单（从 git clone 获取）：
  // 2014年12月: 一(mp3), 二(MP3), 三(MP3)
  // 2015年6月: 一(mp3), 二(MP3), 三(mp3)
  // 2015年12月: 一(mp3), 二(MP3), 三(MP3)
  // 2016年6月: 一(mp3), 二(mp3)  [缺第三套]
  const cet6Files: Array<{ year: number; month: 6 | 12; set: 1 | 2 | 3; ext: string }> = [
    { year: 2014, month: 12, set: 1, ext: '.mp3' },
    { year: 2014, month: 12, set: 2, ext: '.MP3' },
    { year: 2014, month: 12, set: 3, ext: '.MP3' },
    { year: 2015, month: 6, set: 1, ext: '.mp3' },
    { year: 2015, month: 6, set: 2, ext: '.MP3' },
    { year: 2015, month: 6, set: 3, ext: '.mp3' },
    { year: 2015, month: 12, set: 1, ext: '.mp3' },
    { year: 2015, month: 12, set: 2, ext: '.MP3' },
    { year: 2015, month: 12, set: 3, ext: '.MP3' },
    { year: 2016, month: 6, set: 1, ext: '.mp3' },
    { year: 2016, month: 6, set: 2, ext: '.mp3' },
  ]
  for (const f of cet6Files) {
    const setCn = SET_CN[f.set]
    resources.push({
      exam: 'cet6',
      year: f.year,
      month: f.month,
      set: f.set,
      audioUrl: `${CET6_YOUDAO_BASE}/${f.year}年${f.month}月六级真题（${setCn}）${f.ext}`,
      hasTranscript: false,
      source: 'ecator/cet6-youdaoxuetang-whole',
    })
  }

  // YoYo-CheckNow: 2019-2022 CET4/CET6 第1套
  const yoyoPapers = [
    { year: 2022, month: 6, exam: 'cet6' as const },
    { year: 2021, month: 12, exam: 'cet6' as const },
    { year: 2021, month: 6, exam: 'cet6' as const },
    { year: 2020, month: 12, exam: 'cet6' as const },
    { year: 2020, month: 9, exam: 'cet6' as const },
    { year: 2019, month: 12, exam: 'cet6' as const },
    { year: 2022, month: 6, exam: 'cet4' as const },
    { year: 2021, month: 12, exam: 'cet4' as const },
    { year: 2021, month: 6, exam: 'cet4' as const },
    { year: 2020, month: 12, exam: 'cet4' as const },
    { year: 2020, month: 9, exam: 'cet4' as const },
    { year: 2019, month: 12, exam: 'cet4' as const },
  ]
  for (const p of yoyoPapers) {
    const level = p.exam === 'cet4' ? '四级' : '六级'
    const monthStr = String(p.month).padStart(2, '0')
    resources.push({
      exam: p.exam,
      year: p.year,
      month: p.month as 6 | 12 | 9,
      set: 1,
      audioUrl: `${YOYO_PAGES}/${p.year}年${monthStr}月${level}真题(第1套).mp3`,
      hasTranscript: false,
      source: 'YoYo-CheckNow',
    })
  }

  return resources
}

// 所有 GitHub 音频资源
export const githubAudioResources: GitHubAudioResource[] = buildResources()

// 查找匹配的 GitHub 音频资源
export function findGitHubAudio(
  exam: 'cet4' | 'cet6',
  year: number,
  season: 'June' | 'December',
  set: 1 | 2 | 3
): GitHubAudioResource | null {
  const month = season === 'June' ? 6 : 12
  // 精确匹配
  let found = githubAudioResources.find(
    (r) => r.exam === exam && r.year === year && r.month === month && r.set === set
  )
  if (found) return found

  // 同年同月任意套
  found = githubAudioResources.find(
    (r) => r.exam === exam && r.year === year && r.month === month
  )
  if (found) return found

  // 同年任意月任意套
  found = githubAudioResources.find(
    (r) => r.exam === exam && r.year === year
  )
  return found || null
}

// 解析 LRC 文件为段落式原文
export function parseLRC(lrcContent: string): string {
  // LRC 文件可能使用 \r\n 或 \n 换行
  const lines = lrcContent.split(/\r?\n/)
  const sentences: string[] = []
  for (const line of lines) {
    // LRC 格式: [mm:ss.xx] 文本
    const match = line.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/)
    if (match) {
      const text = match[3].trim()
      if (text) sentences.push(text)
    }
  }
  // 每 4-5 句一段
  const paragraphs: string[] = []
  for (let i = 0; i < sentences.length; i += 5) {
    paragraphs.push(sentences.slice(i, i + 5).join(' '))
  }
  return paragraphs.join('\n\n')
}

// 统计
export function getGitHubAudioStats(): {
  total: number
  cet4: number
  cet6: number
  withTranscript: number
  byYear: Record<number, number>
} {
  const byYear: Record<number, number> = {}
  for (const r of githubAudioResources) {
    byYear[r.year] = (byYear[r.year] || 0) + 1
  }
  return {
    total: githubAudioResources.length,
    cet4: githubAudioResources.filter((r) => r.exam === 'cet4').length,
    cet6: githubAudioResources.filter((r) => r.exam === 'cet6').length,
    withTranscript: githubAudioResources.filter((r) => r.hasTranscript).length,
    byYear,
  }
}
