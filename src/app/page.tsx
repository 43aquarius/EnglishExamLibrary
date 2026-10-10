'use client'

import { useExamStore } from '@/lib/store'
import { HomeView } from '@/components/exam/home-view'
import { YearListView } from '@/components/exam/year-list-view'
import { ExamView } from '@/components/exam/exam-view'
import { ResultView } from '@/components/exam/result-view'

export default function Home() {
  const view = useExamStore((s) => s.view)

  return (
    <>
      {view === 'home' && <HomeView />}
      {view === 'yearList' && <YearListView />}
      {view === 'exam' && <ExamView />}
      {view === 'result' && <ResultView />}
    </>
  )
}
