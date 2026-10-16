'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import {
  Pen,
  Highlighter,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  X,
} from 'lucide-react'

type Tool = 'pen' | 'highlighter' | 'eraser'

interface Stroke {
  tool: Tool
  color: string
  width: number
  points: Array<{ x: number; y: number; p: number }>
}

interface AnnotationOverlayProps {
  active: boolean
  noteKey: string
  onClose: () => void
}

const PEN_COLORS = [
  { name: '黑', value: '#1a1a1a' },
  { name: '红', value: '#dc2626' },
  { name: '蓝', value: '#2563eb' },
  { name: '绿', value: '#16a34a' },
  { name: '紫', value: '#9333ea' },
]

const HIGHLIGHTER_COLORS = [
  { name: '黄', value: 'rgba(250, 204, 21, 0.3)' },
  { name: '绿', value: 'rgba(134, 239, 172, 0.3)' },
  { name: '蓝', value: 'rgba(147, 197, 253, 0.3)' },
  { name: '粉', value: 'rgba(251, 207, 232, 0.3)' },
]

const PEN_SIZES = [{ name: '细', value: 1.5 }, { name: '中', value: 3 }, { name: '粗', value: 5 }]
const HIGHLIGHTER_SIZES = [{ name: '细', value: 12 }, { name: '中', value: 18 }, { name: '粗', value: 28 }]

/**
 * 透明标注覆盖层
 * 关键设计：canvas 作为 main 内部的 absolute 元素，自然跟随滚动
 * 开启标注模式时 pointer-events:auto 拦截事件用于绘画
 * 关闭时 return null，完全不渲染
 */
export function AnnotationOverlay({ active, noteKey, onClose }: AnnotationOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const currentStrokeRef = useRef<Stroke | null>(null)
  const strokesRef = useRef<Stroke[]>([])
  const redoRef = useRef<Stroke[]>([])

  const [tool, setTool] = useState<Tool>('pen')
  const [penColor, setPenColor] = useState(PEN_COLORS[0].value)
  const [highlighterColor, setHighlighterColor] = useState(HIGHLIGHTER_COLORS[0].value)
  const [penSize, setPenSize] = useState(PEN_SIZES[1].value)
  const [highlighterSize, setHighlighterSize] = useState(HIGHLIGHTER_SIZES[1].value)
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [redoStack, setRedoStack] = useState<Stroke[]>([])
  const [isDrawing, setIsDrawing] = useState(false)

  const currentColor = tool === 'pen' ? penColor : tool === 'highlighter' ? highlighterColor : '#000'
  const currentSize = tool === 'pen' ? penSize : tool === 'highlighter' ? highlighterSize : 25

  // 加载已保存笔记
  useEffect(() => {
    if (!active) return
    try {
      const saved = localStorage.getItem(`annotation-${noteKey}`)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          strokesRef.current = parsed
          setStrokes(parsed)
        }
      }
    } catch {}
  }, [active, noteKey])

  const saveNote = useCallback((s: Stroke[]) => {
    try {
      localStorage.setItem(`annotation-${noteKey}`, JSON.stringify(s))
    } catch {}
  }, [noteKey])

  // 设置 canvas 尺寸 = 父容器（main）的 scrollWidth/scrollHeight
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const parent = canvas.parentElement
    if (!parent) return
    const w = parent.scrollWidth
    const h = parent.scrollHeight
    const dpr = window.devicePixelRatio || 1
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.scale(dpr, dpr)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
    }
    redraw()
  }, [])

  useEffect(() => {
    if (!active) return
    const t = setTimeout(setupCanvas, 100)
    const ro = new ResizeObserver(setupCanvas)
    const canvas = canvasRef.current
    if (canvas?.parentElement) ro.observe(canvas.parentElement)
    return () => { clearTimeout(t); ro.disconnect() }
  }, [active, setupCanvas])

  const drawStroke = (ctx: CanvasRenderingContext2D, stroke: Stroke) => {
    if (stroke.points.length === 0) return
    ctx.save()
    if (stroke.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.strokeStyle = '#000'
      ctx.fillStyle = '#000'
      ctx.lineWidth = stroke.width
    } else {
      ctx.globalCompositeOperation = stroke.tool === 'highlighter' ? 'multiply' : 'source-over'
      ctx.strokeStyle = stroke.color
      ctx.fillStyle = stroke.color
      ctx.lineWidth = stroke.width
    }
    const pts = stroke.points
    if (pts.length === 1) {
      ctx.beginPath()
      ctx.arc(pts[0].x, pts[0].y, Math.max(0.5, stroke.width / 2), 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.beginPath()
      ctx.moveTo(pts[0].x, pts[0].y)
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

  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    ctx.clearRect(0, 0, rect.width, rect.height)
    for (const s of strokesRef.current) drawStroke(ctx, s)
    if (currentStrokeRef.current) drawStroke(ctx, currentStrokeRef.current)
  }, [])

  // 坐标转换：clientX/Y → canvas 内容坐标
  // canvas 是 absolute 在 main 内，跟随滚动，所以直接用 getBoundingClientRect
  const getPos = (e: React.PointerEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0, p: 0.5 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      p: e.pressure > 0 ? e.pressure : 0.5,
    }
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault()
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    const pos = getPos(e)
    const stroke: Stroke = { tool, color: currentColor, width: currentSize, points: [pos] }
    currentStrokeRef.current = stroke
    setIsDrawing(true)
    redoRef.current = []
    setRedoStack([])
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDrawing || !currentStrokeRef.current) return
    e.preventDefault()
    const pos = getPos(e)
    const stroke = currentStrokeRef.current
    const last = stroke.points[stroke.points.length - 1]
    if (Math.hypot(pos.x - last.x, pos.y - last.y) < 1) return
    if (stroke.tool === 'pen' && pos.p > 0) {
      stroke.width = currentSize * (0.5 + pos.p * 0.8)
    }
    stroke.points.push(pos)
    redraw()
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDrawing || !currentStrokeRef.current) return
    e.preventDefault()
    const stroke = currentStrokeRef.current
    currentStrokeRef.current = null
    setIsDrawing(false)
    if (stroke.points.length > 0) {
      const ns = [...strokesRef.current, stroke]
      strokesRef.current = ns
      setStrokes(ns)
      saveNote(ns)
    }
    redraw()
  }

  const undo = () => {
    if (strokesRef.current.length === 0) return
    const last = strokesRef.current[strokesRef.current.length - 1]
    const ns = strokesRef.current.slice(0, -1)
    strokesRef.current = ns
    setStrokes(ns)
    redoRef.current = [...redoRef.current, last]
    setRedoStack(redoRef.current)
    saveNote(ns)
    redraw()
  }

  const redo = () => {
    if (redoRef.current.length === 0) return
    const last = redoRef.current[redoRef.current.length - 1]
    const ns = [...strokesRef.current, last]
    strokesRef.current = ns
    setStrokes(ns)
    redoRef.current = redoRef.current.slice(0, -1)
    setRedoStack(redoRef.current)
    saveNote(ns)
    redraw()
  }

  const clearAll = () => {
    if (strokesRef.current.length === 0) return
    if (!confirm('确定清空所有标注吗？')) return
    redoRef.current = strokesRef.current.slice().reverse()
    setRedoStack(redoRef.current)
    strokesRef.current = []
    setStrokes([])
    saveNote([])
    redraw()
  }

  if (!active) return null

  const colors = tool === 'pen' ? PEN_COLORS : tool === 'highlighter' ? HIGHLIGHTER_COLORS : []
  const sizes = tool === 'pen' ? PEN_SIZES : tool === 'highlighter' ? HIGHLIGHTER_SIZES : []
  const activeColor = tool === 'pen' ? penColor : highlighterColor
  const activeSize = tool === 'pen' ? penSize : highlighterSize

  return (
    <>
      {/* 浮动工具栏 - sticky 在 main 顶部 */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b p-1.5 flex items-center gap-1.5 flex-wrap shadow-sm mb-2">
        <div className="flex items-center gap-0.5 bg-muted rounded-lg p-0.5">
          <ToolBtn active={tool === 'pen'} onClick={() => setTool('pen')} icon={Pen} label="钢笔" />
          <ToolBtn active={tool === 'highlighter'} onClick={() => setTool('highlighter')} icon={Highlighter} label="荧光笔" />
          <ToolBtn active={tool === 'eraser'} onClick={() => setTool('eraser')} icon={Eraser} label="橡皮" />
        </div>

        {(tool === 'pen' || tool === 'highlighter') && (
          <>
            <div className="flex items-center gap-0.5 bg-muted rounded-lg p-0.5">
              {colors.map((c) => (
                <button
                  key={c.value}
                  onClick={() => tool === 'pen' ? setPenColor(c.value) : setHighlighterColor(c.value)}
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded border-2 transition-all ${
                    activeColor === c.value ? 'border-emerald-500 scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                />
              ))}
            </div>
            <div className="flex items-center gap-0.5 bg-muted rounded-lg p-0.5">
              {sizes.map((s) => (
                <button
                  key={s.value}
                  onClick={() => tool === 'pen' ? setPenSize(s.value) : setHighlighterSize(s.value)}
                  className={`w-7 h-6 rounded flex items-center justify-center transition-all ${
                    activeSize === s.value ? 'bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-500' : 'hover:bg-background'
                  }`}
                >
                  <div className="rounded-full bg-foreground" style={{ width: `${s.value + 1}px`, height: `${s.value + 1}px` }} />
                </button>
              ))}
            </div>
          </>
        )}

        <div className="flex items-center gap-0.5 bg-muted rounded-lg p-0.5">
          <ToolBtn active={false} onClick={undo} icon={Undo2} label="撤销" disabled={strokes.length === 0} />
          <ToolBtn active={false} onClick={redo} icon={Redo2} label="重做" disabled={redoStack.length === 0} />
          <ToolBtn active={false} onClick={clearAll} icon={Trash2} label="清空" disabled={strokes.length === 0} />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium hidden sm:inline">
            ✏️ 标注模式：可直接在题目上勾画
          </span>
          <Button variant="default" size="sm" onClick={onClose} className="gap-1 h-7">
            <X className="w-3.5 h-3.5" /> 退出标注
          </Button>
        </div>
      </div>

      {/* 透明 canvas - absolute 定位在 main 内部，跟随滚动 */}
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 touch-none"
        style={{
          touchAction: 'none',
          pointerEvents: 'auto',
          zIndex: 30,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
    </>
  )
}

function ToolBtn({
  active, onClick, icon: Icon, label, disabled,
}: {
  active: boolean; onClick: () => void; icon: typeof Pen; label: string; disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-7 h-7 rounded flex items-center justify-center transition-all ${
        active ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400' : 'hover:bg-background text-muted-foreground'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      title={label}
    >
      <Icon className="w-3.5 h-3.5" />
    </button>
  )
}
