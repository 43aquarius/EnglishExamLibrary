'use client'

import { useEffect } from 'react'

function applyStoredTheme() {
  const stored = localStorage.getItem('theme')
  const isDark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.classList.toggle('dark', isDark)
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // 水合后再次应用本地主题（防止 html.class 在水合过程中被重置）
    applyStoredTheme()
    // 同步 system 主题变化
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      const stored = localStorage.getItem('theme')
      if (!stored) applyStoredTheme()
    }
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [])

  return <>{children}</>
}
