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
  X,
  Maximize2,
  Minimize2,
  Hand,
} from 'lucide-react'

type Tool = 'pen' | 'highlighter' | 'eraser' | 'hand'

interface Stroke {
  tool: Tool
  color: string
  width: number
  points: Array<{ x: number; y: number; p: number }>  // p = pressure (0-1)
}

interface InkCanvasProps {
  noteKey: string
  embedded?: boolean
}

// 参考 GoodNotes/Notable 的工具栏设计
const PEN_COLORS = [
  { name: '黑', value: '#1a1a1a' },
  { name: '红', value: '#dc2626' },
  { name: '蓝', value: '#2563eb' },
  { name: '绿', value: '#16a34a' },
  { name: '紫', value: '#9333ea' },
  { name: '橙', value: '#ea580c' },
]

const HIGHLIGHTER_COLORS = [
  { name: '黄', value: 'rgba(250, 204, 21, 0.35)' },
  { name: '绿', value: 'rgba(134, 239, 172, 0.35)' },
  { name: '蓝', value: 'rgba(147, 197, 253, 0.35)' },
  { name: '粉', value: 'rgba(251, 207, 232, 0.35)' },
]

const PEN_SIZES = [
  { name: '细', value: 1.5 },
  { name: '中', value: 3 },
  { name: '粗', value: 5 },
]

const HIGHLIGHTER_SIZES = [
  { name: '细', value: 12 },
  { name: '中', value: 18 },
  { name: '粗', value: 28 },
]

export function InkCanvas({ noteKey, embedded = false }: InkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const currentStrokeRef = useRef<Stroke | null>(null)
  const strokesRef = useRef<Stroke[]>([])  // 同步 ref 用于绘制
  const redoRef = useRef<Stroke[]>([])

  const [tool, setTool] = useState<Tool>('pen')
  const [penColor, setPenColor] = useState(PEN_COLORS[0].value)
  const [highlighterColor, setHighlighterColor] = useState(HIGHLIGHTER_COLORS[0].value)
  const [penSize, setPenSize] = useState(PEN_SIZES[1].value)
  const [highlighterSize, setHighlighterSize] = useState(HIGHLIGHTER_SIZES[1].value)
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [redoStack, setRedoStack] = useState<Stroke[]>([])
  const [isDrawing, setIsDrawing] = useState(false)
  const [showToolbar, setShowToolbar] = useState(true)

  // 当前工具的有效参数
  const currentColor = tool === 'pen' ? penColor : tool === 'highlighter' ? highlighterColor : '#000'
  const currentSize = tool === 'pen' ? penSize : tool === 'highlighter' ? highlighterSize : 25

  // 加载已保存的笔记
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`ink-note-${noteKey}`)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          setStrokes(parsed)
          strokesRef.current = parsed
        }
      }
    } catch {}
  }, [noteKey])

  // 保存笔记
  const saveNote = useCallback((newStrokes: Stroke[]) => {
    try {
      localStorage.setItem(`ink-note-${noteKey}`, JSON.stringify(newStrokes))
    } catch {}
  }, [noteKey])

  // 设置 Canvas 高 DPI + 重绘
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const rect = container.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    canvas.style.width = `${rect.width}px`
    canvas.style.height = `${rect.height}px`
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.scale(dpr, dpr)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
    }
    redraw()
  }, [])

  useEffect(() => {
    setupCanvas()
    const ro = new ResizeObserver(setupCanvas)
    if (containerRef.current) ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [setupCanvas])

  // 绘制单条 stroke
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
      // 用 quadraticCurveTo 平滑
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

  // 重绘所有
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

  // 获取相对坐标 + 压力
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
    if (tool === 'hand') return
    e.preventDefault()
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    const pos = getPos(e)
    const stroke: Stroke = {
      tool,
      color: currentColor,
      width: currentSize,
      points: [pos],
    }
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
    const dist = Math.hypot(pos.x - last.x, pos.y - last.y)
    if (dist < 1) return
    // 压力影响宽度（仅 pen）
    if (stroke.tool === 'pen' && pos.p > 0) {
      stroke.width = currentSize * (0.5 + pos.p * 0.8)
    }
    stroke.points.push(pos)
    // 增量绘制（只画最后一段）
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      if (ctx && stroke.points.length >= 2) {
        drawStroke(ctx, stroke)
      }
    }
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDrawing || !currentStrokeRef.current) return
    e.preventDefault()
    const stroke = currentStrokeRef.current
    currentStrokeRef.current = null
    setIsDrawing(false)
    if (stroke.points.length > 0) {
      const newStrokes = [...strokesRef.current, stroke]
      strokesRef.current = newStrokes
      setStrokes(newStrokes)
      saveNote(newStrokes)
    }
    redraw()
  }

  const undo = () => {
    if (strokesRef.current.length === 0) return
    const last = strokesRef.current[strokesRef.current.length - 1]
    const newStrokes = strokesRef.current.slice(0, -1)
    strokesRef.current = newStrokes
    setStrokes(newStrokes)
    const newRedo = [...redoRef.current, last]
    redoRef.current = newRedo
    setRedoStack(newRedo)
    saveNote(newStrokes)
    setTimeout(redraw, 0)
  }

  const redo = () => {
    if (redoRef.current.length === 0) return
    const last = redoRef.current[redoRef.current.length - 1]
    const newStrokes = [...strokesRef.current, last]
    strokesRef.current = newStrokes
    setStrokes(newStrokes)
    const newRedo = redoRef.current.slice(0, -1)
    redoRef.current = newRedo
    setRedoStack(newRedo)
    saveNote(newStrokes)
    setTimeout(redraw, 0)
  }

  const clear = () => {
    if (strokesRef.current.length === 0) return
    if (!confirm('确定清空所有笔迹吗？')) return
    redoRef.current = strokesRef.current.slice().reverse()
    setRedoStack(redoRef.current)
    strokesRef.current = []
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
      {/* 工具栏 - 参考 GoodNotes 紧凑设计 */}
      {showToolbar ? (
        <div className="shrink-0 border-b bg-muted/30 p-1.5 sm:p-2">
          <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
            {/* 工具组 */}
            <div className="flex items-center gap-0.5 bg-background rounded-lg p-0.5 border">
              <ToolBtn active={tool === 'pen'} onClick={() => setTool('pen')} icon={Pen} label="钢笔" />
              <ToolBtn active={tool === 'highlighter'} onClick={() => setTool('highlighter')} icon={Highlighter} label="荧光笔" />
              <ToolBtn active={tool === 'eraser'} onClick={() => setTool('eraser')} icon={Eraser} label="橡皮" />
              <ToolBtn active={tool === 'hand'} onClick={() => setTool('hand')} icon={Hand} label="移动" />
            </div>

            {/* 颜色组 */}
            {(tool === 'pen' || tool === 'highlighter') && (
              <div className="flex items-center gap-0.5 bg-background rounded-lg p-0.5 border">
                {colors.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => tool === 'pen' ? setPenColor(c.value) : setHighlighterColor(c.value)}
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded border-2 transition-all ${
                      activeColor === c.value ? 'border-emerald-500 scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c.value }}
                    title={c.name}
                    aria-label={c.name}
                  />
                ))}
              </div>
            )}

            {/* 粗细组 */}
            {(tool === 'pen' || tool === 'highlighter') && (
              <div className="flex items-center gap-0.5 bg-background rounded-lg p-0.5 border">
                {sizes.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => tool === 'pen' ? setPenSize(s.value) : setHighlighterSize(s.value)}
                    className={`w-7 h-6 sm:w-8 sm:h-7 rounded flex items-center justify-center transition-all ${
                      activeSize === s.value ? 'bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-500' : 'hover:bg-muted'
                    }`}
                    title={s.name}
                    aria-label={`粗细 ${s.name}`}
                  >
                    <div className="rounded-full bg-foreground" style={{ width: `${s.value + 1}px`, height: `${s.value + 1}px` }} />
                  </button>
                ))}
              </div>
            )}

            {/* 操作组 */}
            <div className="flex items-center gap-0.5 bg-background rounded-lg p-0.5 border">
              <ToolBtn active={false} onClick={undo} icon={Undo2} label="撤销" disabled={strokes.length === 0} />
              <ToolBtn active={false} onClick={redo} icon={Redo2} label="重做" disabled={redoStack.length === 0} />
              <ToolBtn active={false} onClick={clear} icon={Trash2} label="清空" disabled={strokes.length === 0} />
            </div>

            <div className="ml-auto flex items-center gap-1.5">
              <Badge variant="outline" className="text-[10px] font-mono-tabular gap-1 hidden sm:flex">
                {strokes.length} 笔
              </Badge>
              {embedded && (
                <Button variant="ghost" size="sm" onClick={() => setShowToolbar(false)} className="h-7 w-7 p-0">
                  <Minimize2 className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowToolbar(true)}
          className="shrink-0 border-b bg-muted/30 p-1.5 text-xs text-muted-foreground hover:bg-muted flex items-center justify-center gap-1"
        >
          <Maximize2 className="w-3 h-3" /> 显示工具栏
        </button>
      )}

      {/* 画布 - 模拟笔记本横线 */}
      <div ref={containerRef} className="flex-1 relative overflow-hidden bg-white dark:bg-muted/20">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(to bottom, transparent 31px, rgba(99, 102, 241, 0.08) 32px)',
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

function ToolBtn({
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
      className={`w-7 h-7 sm:w-8 sm:h-8 rounded flex items-center justify-center transition-all ${
        active
          ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
          : 'hover:bg-muted text-muted-foreground'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      title={label}
      aria-label={label}
    >
      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
    </button>
  )
}
