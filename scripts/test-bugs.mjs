import { buildExam } from '../src/lib/exam-data.ts'

const cases = [
  ['cet4', 2026, 'June', 1, 'CET-4 2026.6 S1'],
  ['cet4', 2026, 'June', 3, 'CET-4 2026.6 S3 (no nangua)'],
  ['cet4', 2015, 'June', 1, 'CET-4 2015.6 S1 (GitHub era)'],
  ['cet6', 2024, 'June', 1, 'CET-6 2024.6 S1'],
  ['kaoyan1', 2026, 'December', 1, '考研英语一 2026'],
  ['kaoyan2', 2026, 'December', 1, '考研英语二 2026'],
]

for (const [cat, year, season, set, desc] of cases) {
  const exam = buildExam(cat, year, season, set)
  console.log(`\n=== ${desc} ===`)
  console.log('  title:', exam.title)
  console.log('  totalScore:', exam.totalScore)
  const lq = exam.listening.reduce((s,p)=>s+p.questions.length,0)
  console.log('  listening:', exam.listening.length, '段,', lq, '题')
  if (exam.listening.length > 0) {
    console.log('  音频URL:', exam.listening[0].audioUrl.slice(0, 80))
    const nums = []
    exam.listening.forEach(p => p.questions.forEach(q => nums.push(q.number)))
    if (nums.length > 0) {
      const sorted = [...new Set(nums)].sort((a,b)=>a-b)
      console.log('  听力题号:', sorted[0], '-', sorted[sorted.length-1])
    }
    const pts = exam.listening[0].questions[0].points
    console.log('  听力分值:', pts, pts === 7.1 ? '✅' : '❌')
  }
  const rq = exam.reading.reduce((s,p)=>s+p.questions.length,0)
  console.log('  reading:', exam.reading.length, '篇,', rq, '题')
  if (exam.reading.length > 0) {
    const pts = exam.reading[0].questions[0].points
    const exp = cat.startsWith('kaoyan') ? 2 : 14.2
    console.log('  阅读分值:', pts, pts === exp ? '✅' : `❌ (期望${exp})`)
  }
  console.log('  cloze:', exam.bankedCloze?.questions.length || 0, '题')
  if (exam.bankedCloze) {
    const pts = exam.bankedCloze.questions[0].points
    const exp = cat.startsWith('kaoyan') ? 0.5 : 3.55
    console.log('  完形分值:', pts, pts === exp ? '✅' : `❌ (期望${exp})`)
  }
  console.log('  matching:', exam.matching?.questions.length || 0, '题')
  if (exam.matching) {
    const pts = exam.matching.questions[0].points
    const exp = cat.startsWith('kaoyan') ? 2 : 1
    console.log('  匹配分值:', pts, pts === exp ? '✅' : `❌ (期望${exp})`)
  }
  
  if (cat.startsWith('kaoyan')) {
    console.log('  考研无听力:', exam.listening.length === 0 ? '✅' : '❌ BUG!')
  }
}
