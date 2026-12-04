'use client'

import { useEffect } from 'react'
import { useExamStore } from '@/lib/store'
import type { View } from '@/lib/types'
import { HomeView } from '@/components/exam/home-view'
import { YearListView } from '@/components/exam/year-list-view'
import { ExamView } from '@/components/exam/exam-view'
import { ResultView } from '@/components/exam/result-view'
import { PdfLibraryView } from '@/components/exam/pdf-library-view'
import { IntensiveLibraryView, IntensiveView } from '@/components/exam/intensive-view'
import { RankView } from '@/components/exam/rank-view'

export default function Home() {
  const view = useExamStore((s) => s.view)
  const restoreView = useExamStore((s) => s.restoreView)

  useEffect(() => {
    const onPopState = () => {
      const target = (window.history.state?.view as View | undefined) || 'home'
      if (target === useExamStore.getState().view) return
      restoreView(target)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [restoreView])

  useEffect(() => {
    // 浏览器前进/后退恢复的视图已存在于历史栈中，不再重复压栈
    if (window.history.state?.view === view) return
    // 每次切换页面压入一条历史记录，浏览器「后退」即可逐级返回
    window.history.pushState({ view }, '', window.location.pathname)
    // 切换页面后回到顶部，避免停在上一页的滚动位置
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [view])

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
