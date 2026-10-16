// 在浏览器中执行的端到端测试脚本
// 测试各考试类型的题目完整性和音频可用性

async function testExam(cat, year, season, set, desc) {
  // 通过 store API 触发加载
  const store = window.__examStore
  if (!store) return { desc, error: 'no store' }

  store.selectExam(cat, year, season, set)
  // 等待加载
  await new Promise(r => setTimeout(r, 4000))

  const state = store.getState ? store.getState() : store
  const exam = state.currentExam
  if (!exam) return { desc, error: 'exam not loaded' }

  const listeningQs = exam.listening.reduce((s, p) => s + p.questions.length, 0)
  const readingQs = exam.reading.reduce((s, p) => s + p.questions.length, 0)
  const clozeQs = exam.bankedCloze?.questions.length || 0
  const matchingQs = exam.matching?.questions.length || 0

  // 检查音频 URL
  const audioUrls = exam.listening.map(p => p.audioUrl)
  const audioResults = await Promise.all(audioUrls.slice(0, 3).map(async (url, i) => {
    if (!url) return { i, status: 'no-url' }
    try {
      const r = await fetch(url, { method: 'HEAD', mode: 'no-cors' })
      return { i, url: url.slice(-50), ok: true }
    } catch (e) {
      return { i, url: url.slice(-50), ok: false, error: e.message }
    }
  }))

  // 检查题号连续性
  const allNums = []
  exam.listening.forEach(p => p.questions.forEach(q => allNums.push(q.number)))
  let continuous = true
  if (allNums.length > 0) {
    const sorted = [...allNums].sort((a, b) => a - b)
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] !== sorted[i-1] + 1) { continuous = false; break }
    }
  }

  return {
    desc,
    listening: { passages: exam.listening.length, questions: listeningQs, continuous, audioResults },
    reading: { passages: exam.reading.length, questions: readingQs },
    cloze: clozeQs,
    matching: matchingQs,
    title: exam.title,
    totalScore: exam.totalScore,
  }
}

const tests = [
  ['cet4', 2026, 'June', 1, 'CET-4 2026.6 S1'],
  ['cet4', 2026, 'June', 3, 'CET-4 2026.6 S3 (no nangua data)'],
  ['cet4', 2020, 'December', 2, 'CET-4 2020.12 S2'],
  ['cet4', 2015, 'June', 1, 'CET-4 2015.6 S1 (GitHub)'],
  ['cet6', 2024, 'June', 1, 'CET-6 2024.6 S1'],
  ['cet6', 2018, 'December', 1, 'CET-6 2018.12 S1'],
  ['kaoyan1', 2026, 'December', 1, '考研英语一 2026'],
  ['kaoyan2', 2026, 'December', 1, '考研英语二 2026'],
]

const results = []
for (const t of tests) {
  const r = await testExam(t[0], t[1], t[2], t[3], t[4])
  results.push(r)
}
return results
