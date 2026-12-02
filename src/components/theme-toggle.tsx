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
    const apply = () => {
      if (t === 'system') {
        localStorage.removeItem('theme')
      } else {
        localStorage.setItem('theme', t)
      }
      const isDark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.classList.toggle('dark', isDark)
    }
    // 支持 View Transitions 的浏览器：整页交叉淡化（参照 ui-moments 主题切换）
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void }
    if (typeof doc.startViewTransition === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      doc.startViewTransition(apply)
    } else {
      apply()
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
