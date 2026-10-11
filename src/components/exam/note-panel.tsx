'use client'

import { useState, useEffect } from 'react'
import { InkCanvas } from './ink-canvas'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Pen, ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react'

interface NotePanelProps {
  noteKey: string
  // 触发按钮的 label
  triggerLabel?: string
}

export function NotePanel({ noteKey, triggerLabel = '笔记' }: NotePanelProps) {
  const [open, setOpen] = useState(false)
  const [isTablet, setIsTablet] = useState(false)

  // 检测是否是平板（触摸设备 + 较大屏幕）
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
      {/* 触发按钮 */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-1.5"
      >
        <Pen className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{triggerLabel}</span>
      </Button>

      {/* 桌面/平板：侧边抽屉式笔记面板 */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="w-full sm:w-[500px] lg:w-[600px] p-0 flex flex-col"
        >
          <SheetHeader className="shrink-0 p-3 border-b bg-muted/30">
            <div className="flex items-center justify-between">
              <SheetTitle className="flex items-center gap-1.5 text-sm">
                <Pen className="w-4 h-4" />
                手写笔记
              </SheetTitle>
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)} className="h-7 w-7 p-0">
                <X className="w-4 h-4" />
              </Button>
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

// 全屏笔记模式（用于平板横屏）
export function FullScreenNote({ noteKey, onClose }: { noteKey: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      <div className="shrink-0 p-3 border-b bg-muted/30 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm font-semibold">
          <Pen className="w-4 h-4" />
          手写笔记（全屏模式）
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} className="gap-1">
          <X className="w-4 h-4" /> 关闭
        </Button>
      </div>
      <div className="flex-1 overflow-hidden">
        <InkCanvas noteKey={noteKey} />
      </div>
    </div>
  )
}
