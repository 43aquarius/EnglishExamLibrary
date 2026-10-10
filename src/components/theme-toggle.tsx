'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Sun, Moon, Monitor } from 'lucide-react'

type Theme = 'light' | 'dark' | 'system'

// 同步读取初始主题，避免 useEffect setState
function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'system'
  return (localStorage.getItem('theme') as Theme) || 'system'
}

function getResolvedIsDark(t: Theme): boolean {
  if (t === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  return t === 'dark'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  const applyTheme = useCallback((t: Theme) => {
    setTheme(t)
    if (t === 'system') {
      localStorage.removeItem('theme')
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (isDark) document.documentElement.classList.add('dark')
      else document.documentElement.classList.remove('dark')
    } else {
      localStorage.setItem('theme', t)
      if (t === 'dark') document.documentElement.classList.add('dark')
      else document.documentElement.classList.remove('dark')
    }
  }, [])

  const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
  const Icon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor
  const label = theme === 'light' ? '浅色' : theme === 'dark' ? '深色' : '跟随系统'

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => applyTheme(next)}
      className="h-9 w-9"
      title={`当前: ${label}（点击切换）`}
      aria-label={`切换主题，当前${label}`}
    >
      <Icon className="h-4 w-4" />
    </Button>
  )
}
