'use client'

import { useState, useEffect } from 'react'
import { InkCanvas } from './ink-canvas'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Pen, X, Maximize2, Minimize2 } from 'lucide-react'

interface NotePanelProps {
  noteKey: string
  triggerLabel?: string
}

export function NotePanel({ noteKey, triggerLabel = '笔记' }: NotePanelProps) {
  const [open, setOpen] = useState(false)
  const [fullScreen, setFullScreen] = useState(false)
  const [isTablet, setIsTablet] = useState(false)

  // 检测平板（触摸 + 较大屏幕）
  useEffect(() => {
    const check = () => {
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
      const w = window.innerWidth
      setIsTablet(hasTouch && w >= 768)
    }
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-1.5"
      >
        <Pen className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{triggerLabel}</span>
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className={`p-0 flex flex-col ${fullScreen ? 'w-full sm:w-full' : 'w-full sm:w-[500px] lg:w-[600px]'}`}
        >
          <SheetHeader className="shrink-0 p-2 border-b bg-muted/30">
            <div className="flex items-center justify-between">
              <SheetTitle className="flex items-center gap-1.5 text-sm">
                <Pen className="w-4 h-4" />
                手写笔记
                {isTablet && (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 ml-1">
                    · 触控笔已就绪
                  </span>
                )}
              </SheetTitle>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFullScreen(!fullScreen)}
                  className="h-7 w-7 p-0"
                  title={fullScreen ? '退出全屏' : '全屏'}
                >
                  {fullScreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setOpen(false)}
                  className="h-7 w-7 p-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </SheetHeader>
          <div className="flex-1 overflow-hidden">
            <InkCanvas embedded noteKey={noteKey} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
