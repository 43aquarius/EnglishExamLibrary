'use client'

import { useExamStore } from '@/lib/store'
import { HomeView } from '@/components/exam/home-view'
import { YearListView } from '@/components/exam/year-list-view'
import { ExamView } from '@/components/exam/exam-view'
import { ResultView } from '@/components/exam/result-view'
import { PdfLibraryView } from '@/components/exam/pdf-library-view'
import { IntensiveLibraryView, IntensiveView } from '@/components/exam/intensive-view'
import { RankView } from '@/components/exam/rank-view'

export default function Home() {
  const view = useExamStore((s) => s.view)

  return (
    <>
      {view === 'home' && <HomeView />}
      {view === 'yearList' && <YearListView />}
      {view === 'exam' && <ExamView />}
      {view === 'result' && <ResultView />}
      {view === 'pdfLibrary' && <PdfLibraryView />}
      {view === 'intensiveLibrary' && <IntensiveLibraryView />}
      {view === 'intensive' && <IntensiveView />}
      {view === 'rank' && <RankView />}
    </>
  )
}
