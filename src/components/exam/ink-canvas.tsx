'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Pen,
  Highlighter,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Hand,
  Type,
} from 'lucide-react'

type Tool = 'pen' | 'highlighter' | 'eraser' | 'hand'

interface Stroke {
  tool: Tool
  color: string
  width: number
  points: Array<{ x: number; y: number; t: number }>
}

interface InkCanvasProps {
  // 嵌入模式下隐藏标题栏
  embedded?: boolean
  // 笔记保存的 key（用于 localStorage 持久化）
  noteKey: string
}

const PEN_COLORS = [
  { name: '黑', value: '#1a1a1a' },
  { name: '红', value: '#dc2626' },
  { name: '蓝', value: '#2563eb' },
  { name: '绿', value: '#16a34a' },
  { name: '紫', value: '#9333ea' },
  { name: '橙', value: '#ea580c' },
]

const HIGHLIGHTER_COLORS = [
  { name: '黄', value: 'rgba(250, 204, 21, 0.4)' },
  { name: '绿', value: 'rgba(134, 239, 172, 0.4)' },
  { name: '蓝', value: 'rgba(147, 197, 253, 0.4)' },
  { name: '粉', value: 'rgba(251, 207, 232, 0.4)' },
]

const PEN_SIZES = [
  { name: '细', value: 2 },
  { name: '中', value: 4 },
  { name: '粗', value: 7 },
]

const HIGHLIGHTER_SIZES = [
  { name: '细', value: 10 },
  { name: '中', value: 16 },
  { name: '粗', value: 24 },
]

export function InkCanvas({ embedded = false, noteKey }: InkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [tool, setTool] = useState<Tool>('pen')
  const [penColor, setPenColor] = useState(PEN_COLORS[0].value)
  const [highlighterColor, setHighlighterColor] = useState(HIGHLIGHTER_COLORS[0].value)
  const [penSize, setPenSize] = useState(PEN_SIZES[1].value)
  const [highlighterSize, setHighlighterSize] = useState(HIGHLIGHTER_SIZES[1].value)
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [redoStack, setRedoStack] = useState<Stroke[]>([])
  const [isDrawing, setIsDrawing] = useState(false)
  const [showToolbar, setShowToolbar] = useState(true)
  const [dpr, setDpr] = useState(1)

  const currentStrokeRef = useRef<Stroke | null>(null)

  // 当前工具的有效颜色和宽度
  const currentColor = tool === 'pen' ? penColor : tool === 'highlighter' ? highlighterColor : '#000'
  const currentSize = tool === 'pen' ? penSize : tool === 'highlighter' ? highlighterSize : 20

  // 加载已保存的笔记
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`ink-note-${noteKey}`)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setStrokes(parsed)
      }
    } catch {}
  }, [noteKey])

  // 保存笔记
  const saveNote = useCallback((newStrokes: Stroke[]) => {
    try {
      localStorage.setItem(`ink-note-${noteKey}`, JSON.stringify(newStrokes))
    } catch {}
  }, [noteKey])

  // 设置 Canvas 高 DPI
  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const setupCanvas = () => {
      const rect = container.getBoundingClientRect()
      const newDpr = window.devicePixelRatio || 1
      setDpr(newDpr)
      canvas.width = rect.width * newDpr
      canvas.height = rect.height * newDpr
      canvas.style.width = `${rect.width}px`
      canvas.style.height = `${rect.height}px`
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.scale(newDpr, newDpr)
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
      }
      redraw()
    }

    setupCanvas()
    const ro = new ResizeObserver(setupCanvas)
    ro.observe(container)
    return () => ro.disconnect()
  }, [])

  // 重绘所有 strokes
  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    ctx.clearRect(0, 0, rect.width, rect.height)

    // 绘制所有 strokes
    for (const stroke of strokes) {
      drawStroke(ctx, stroke)
    }
    // 绘制当前 stroke
    if (currentStrokeRef.current) {
      drawStroke(ctx, currentStrokeRef.current)
    }
  }, [strokes])

  const drawStroke = (ctx: CanvasRenderingContext2D, stroke: Stroke) => {
    if (stroke.points.length === 0) return

    ctx.save()
    if (stroke.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.strokeStyle = '#000'
      ctx.lineWidth = stroke.width
    } else {
      ctx.globalCompositeOperation = stroke.tool === 'highlighter' ? 'multiply' : 'source-over'
      ctx.strokeStyle = stroke.color
      ctx.lineWidth = stroke.width
      if (stroke.tool === 'highlighter') {
        ctx.globalAlpha = 1 // 颜色已含 alpha
      }
    }

    ctx.beginPath()
    const pts = stroke.points
    if (pts.length === 1) {
      // 单点：画一个圆
      ctx.arc(pts[0].x, pts[0].y, stroke.width / 2, 0, Math.PI * 2)
      ctx.fillStyle = stroke.tool === 'eraser' ? '#000' : stroke.color
      ctx.fill()
    } else {
      ctx.moveTo(pts[0].x, pts[0].y)
      // 使用 quadraticCurveTo 让线条更平滑
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2
        const midY = (pts[i].y + pts[i + 1].y) / 2
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY)
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y)
      ctx.stroke()
    }
    ctx.restore()
  }

  // 获取相对坐标
  const getPos = (e: React.PointerEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  // 指针按下
  const handlePointerDown = (e: React.PointerEvent) => {
    if (tool === 'hand') return
    e.preventDefault()
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    const pos = getPos(e)
    const stroke: Stroke = {
      tool,
      color: currentColor,
      width: currentSize,
      points: [{ ...pos, t: Date.now() }],
    }
    currentStrokeRef.current = stroke
    setIsDrawing(true)
    setRedoStack([]) // 清空 redo
  }

  // 指针移动
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDrawing || !currentStrokeRef.current) return
    e.preventDefault()
    const pos = getPos(e)
    const stroke = currentStrokeRef.current
    const lastPoint = stroke.points[stroke.points.length - 1]
    // 过滤过于密集的点（基于距离）
    const dist = Math.hypot(pos.x - lastPoint.x, pos.y - lastPoint.y)
    if (dist < 1.5) return
    stroke.points.push({ ...pos, t: Date.now() })
    // 增量绘制
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      if (ctx) drawStroke(ctx, stroke)
    }
  }

  // 指针抬起
  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDrawing || !currentStrokeRef.current) return
    e.preventDefault()
    const stroke = currentStrokeRef.current
    currentStrokeRef.current = null
    setIsDrawing(false)
    if (stroke.points.length > 0) {
      const newStrokes = [...strokes, stroke]
      setStrokes(newStrokes)
      saveNote(newStrokes)
    }
    redraw()
  }

  // 撤销
  const undo = () => {
    if (strokes.length === 0) return
    const last = strokes[strokes.length - 1]
    const newStrokes = strokes.slice(0, -1)
    setStrokes(newStrokes)
    setRedoStack([...redoStack, last])
    saveNote(newStrokes)
    setTimeout(redraw, 0)
  }

  // 重做
  const redo = () => {
    if (redoStack.length === 0) return
    const last = redoStack[redoStack.length - 1]
    const newStrokes = [...strokes, last]
    setStrokes(newStrokes)
    setRedoStack(redoStack.slice(0, -1))
    saveNote(newStrokes)
    setTimeout(redraw, 0)
  }

  // 清空
  const clear = () => {
    if (strokes.length === 0) return
    if (!confirm('确定清空所有笔迹吗？')) return
    setRedoStack(strokes.slice().reverse())
    setStrokes([])
    saveNote([])
    setTimeout(redraw, 0)
  }

  const colors = tool === 'pen' ? PEN_COLORS : tool === 'highlighter' ? HIGHLIGHTER_COLORS : []
  const sizes = tool === 'pen' ? PEN_SIZES : tool === 'highlighter' ? HIGHLIGHTER_SIZES : []
  const activeColor = tool === 'pen' ? penColor : highlighterColor
  const activeSize = tool === 'pen' ? penSize : highlighterSize

  return (
    <div className="flex flex-col h-full bg-background">
      {/* 工具栏 */}
      {!embedded || showToolbar ? (
        <div className="shrink-0 border-b bg-muted/30 p-2 sm:p-3">
          <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
            {/* 工具选择 */}
            <div className="flex items-center gap-1 bg-background rounded-lg p-1 border">
              <ToolButton active={tool === 'pen'} onClick={() => setTool('pen')} icon={Pen} label="钢笔" />
              <ToolButton active={tool === 'highlighter'} onClick={() => setTool('highlighter')} icon={Highlighter} label="荧光笔" />
              <ToolButton active={tool === 'eraser'} onClick={() => setTool('eraser')} icon={Eraser} label="橡皮擦" />
              <ToolButton active={tool === 'hand'} onClick={() => setTool('hand')} icon={Hand} label="移动" />
            </div>

            {/* 颜色选择 */}
            {(tool === 'pen' || tool === 'highlighter') && (
              <div className="flex items-center gap-1 bg-background rounded-lg p-1 border">
                {colors.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => tool === 'pen' ? setPenColor(c.value) : setHighlighterColor(c.value)}
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md border-2 transition-all ${
                      activeColor === c.value ? 'border-emerald-500 scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c.value }}
                    title={c.name}
                    aria-label={c.name}
                  />
                ))}
              </div>
            )}

            {/* 粗细选择 */}
            {(tool === 'pen' || tool === 'highlighter') && (
              <div className="flex items-center gap-1 bg-background rounded-lg p-1 border">
                {sizes.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => tool === 'pen' ? setPenSize(s.value) : setHighlighterSize(s.value)}
                    className={`w-8 h-7 rounded-md flex items-center justify-center transition-all ${
                      activeSize === s.value ? 'bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-500' : 'hover:bg-muted'
                    }`}
                    title={s.name}
                    aria-label={`粗细 ${s.name}`}
                  >
                    <div
                      className="rounded-full bg-foreground"
                      style={{ width: `${s.value + 1}px`, height: `${s.value + 1}px` }}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* 撤销/重做/清空 */}
            <div className="flex items-center gap-1 bg-background rounded-lg p-1 border">
              <ToolButton active={false} onClick={undo} icon={Undo2} label="撤销" disabled={strokes.length === 0} />
              <ToolButton active={false} onClick={redo} icon={Redo2} label="重做" disabled={redoStack.length === 0} />
              <ToolButton active={false} onClick={clear} icon={Trash2} label="清空" disabled={strokes.length === 0} />
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Badge variant="outline" className="text-[10px] font-mono-tabular gap-1">
                {strokes.length} 笔
              </Badge>
              {embedded && (
                <Button variant="ghost" size="sm" onClick={() => setShowToolbar(!showToolbar)} className="h-8 px-2">
                  {showToolbar ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </Button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowToolbar(true)}
          className="shrink-0 border-b bg-muted/30 p-2 text-xs text-muted-foreground hover:bg-muted flex items-center justify-center gap-1"
        >
          <Maximize2 className="w-3 h-3" /> 显示工具栏
        </button>
      )}

      {/* 画布 */}
      <div ref={containerRef} className="flex-1 relative overflow-hidden bg-white dark:bg-muted/20">
        {/* 横线背景（模拟笔记本） */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(to bottom, transparent 31px, rgba(99, 102, 241, 0.1) 32px)',
            backgroundSize: '100% 32px',
          }}
        />
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 ${tool === 'hand' ? 'cursor-grab' : 'cursor-crosshair'} touch-none`}
          style={{ touchAction: 'none' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />
        {strokes.length === 0 && !isDrawing && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-muted-foreground/40">
              <Pen className="w-10 h-10 mx-auto mb-2" />
              <p className="text-sm">用触控笔在此处书写或标记</p>
              <p className="text-xs mt-1">支持 Apple Pencil / 触控笔 / 鼠标</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ToolButton({
  active,
  onClick,
  icon: Icon,
  label,
  disabled,
}: {
  active: boolean
  onClick: () => void
  icon: typeof Pen
  label: string
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md flex items-center justify-center transition-all ${
        active
          ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
          : 'hover:bg-muted text-muted-foreground'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      title={label}
      aria-label={label}
    >
      <Icon className="w-4 h-4" />
    </button>
  )
}
