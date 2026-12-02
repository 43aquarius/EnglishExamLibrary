'use client'

// ============================================================
// 界面图鉴风格的基础组件（参照 guanmo-ai/ui-moments 的外壳与卡片语言）
// - AppNav：固定顶栏，滚动后毛玻璃；品牌标 hover 旋转；中部链接当前项带圆点
// - MarkerTabs：下划线随当前标签滑动
// - SpotlightCard：ui-item + 跟随指针的高光（ui-card-light）
// - CopyButton：复制后图标形变为对勾 + 轻提示
// - WaveBars：卡片舞台里的装饰波形
// - SiteFooter：发丝线页脚 + 低透明度巨型字标
// ============================================================

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { ThemeToggle } from '@/components/theme-toggle'
import { Github } from 'lucide-react'
import { cn } from '@/lib/utils'

export const SITE_NAME = '英语真题通'
export const SITE_REPO = 'https://github.com/43aquarius/EnglishExamLibrary'

/* ------------------------------------------------------------
 * AppNav
 * ---------------------------------------------------------- */
export function AppNav({
  links,
  right,
  onHome,
  backTo,
}: {
  links?: Array<{ label: string; onClick?: () => void; active?: boolean; href?: string }>
  right?: ReactNode
  onHome: () => void
  backTo?: { label: string; onClick: () => void }
}) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn('fixed inset-x-0 top-0 z-50 h-[60px] transition-[background,box-shadow] duration-300', scrolled ? 'shadow-[0_1px_var(--border)]' : '')}
      style={{
        background: scrolled ? 'var(--scrim)' : 'var(--background)',
        backdropFilter: scrolled ? 'blur(18px) saturate(1.5)' : undefined,
        WebkitBackdropFilter: scrolled ? 'blur(18px) saturate(1.5)' : undefined,
      }}
    >
      <div className="wrap grid h-full grid-cols-[1fr_auto_1fr] items-center gap-6 max-[720px]:grid-cols-[auto_1fr_auto] max-[720px]:gap-2">
        <button type="button" onClick={onHome} className="site-brand justify-self-start inline-flex items-center gap-2.5 whitespace-nowrap text-[15px] font-semibold tracking-[-0.025em]">
          <span className="site-mark grid h-7 w-7 place-items-center rounded-[9px] bg-foreground text-background">
            <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform duration-700 ease-out-expo" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 4.5h4.5a2 2 0 0 1 2 2V16a2.5 2.5 0 0 0-2.5-2.5H4z" />
              <path d="M16 4.5h-4.5a2 2 0 0 0-2 2V16a2.5 2.5 0 0 1 2.5-2.5H16z" />
            </svg>
          </span>
          <span className="leading-tight">
            {SITE_NAME}
            <span className="ml-2 hidden font-mono text-[10px] font-medium tracking-[0.12em] text-fg-3 sm:inline">EXAM · LIBRARY</span>
          </span>
        </button>

        <nav className="flex items-center justify-self-center gap-1 max-[720px]:justify-self-end" aria-label="主导航">
          {backTo && (
            <button type="button" onClick={backTo.onClick} className="rounded-full px-3.5 py-1.5 text-[13px] text-fg-2 transition-colors hover:bg-accent hover:text-foreground max-[720px]:px-2">
              ← {backTo.label}
            </button>
          )}
          {links?.map((l) => {
            const cls = 'relative rounded-full px-3.5 py-1.5 text-[13px] transition-colors hover:bg-accent hover:text-foreground max-[720px]:px-2'
            const dot = l.active ? <span className="absolute bottom-0.5 left-[calc(50%-2px)] h-1 w-1 rounded-full bg-foreground" /> : null
            return l.href ? (
              <a key={l.label} href={l.href} className={cn(cls, l.active && 'text-foreground')} aria-current={l.active ? 'page' : undefined}>
                {l.label}
                {dot}
              </a>
            ) : (
              <button key={l.label} type="button" onClick={l.onClick} className={cn(cls, l.active && 'text-foreground')} aria-current={l.active ? 'page' : undefined}>
                {l.label}
                {dot}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center justify-self-end gap-2">
          {right}
          <a
            href={SITE_REPO}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] text-fg-2 transition-colors hover:bg-accent hover:text-foreground max-[560px]:p-2"
            title="GitHub 仓库"
          >
            <Github className="h-3.5 w-3.5" />
            <span className="max-[560px]:hidden">GitHub</span>
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

/* ------------------------------------------------------------
 * MarkerTabs：下划线随当前项滑动（ResizeObserver 测量，无需动画库）
 * ---------------------------------------------------------- */
export function MarkerTabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: Array<{ id: T; label: string; count?: number }>
  value: T
  onChange: (id: T) => void
  className?: string
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const [marker, setMarker] = useState({ left: 0, width: 0 })

  const measure = useCallback(() => {
    const idx = tabs.findIndex((t) => t.id === value)
    const el = refs.current[idx]
    if (el) setMarker({ left: el.offsetLeft, width: el.offsetWidth })
  }, [tabs, value])

  useLayoutEffect(measure, [measure])
  useEffect(() => {
    const ro = new ResizeObserver(measure)
    refs.current.forEach((el) => el && ro.observe(el))
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  return (
    <div className={cn('relative flex items-stretch gap-[clamp(10px,1.7vw,27px)] overflow-x-auto scrollbar-none border-b border-border', className)} role="tablist">
      {tabs.map((t, i) => {
        const active = t.id === value
        return (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el }}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={cn('relative flex-none py-3.5 text-[14px] transition-colors max-[560px]:text-[12px]', active ? 'font-[650] text-foreground' : 'text-fg-3 hover:text-foreground')}
          >
            {t.label}
            {typeof t.count === 'number' && <span className={cn('ml-1.5 font-mono text-[11px]', active ? 'text-foreground' : 'text-fg-3')}>{t.count}</span>}
          </button>
        )
      })}
      <span className="tab-marker" style={{ transform: `translateX(${marker.left}px)`, width: marker.width }} />
    </div>
  )
}

/* ------------------------------------------------------------
 * SpotlightCard：ui-item + 指针高光
 * ---------------------------------------------------------- */
export function SpotlightCard({
  children,
  onClick,
  clickable,
  className,
  stageClassName,
  caption,
  style,
}: {
  children?: ReactNode
  onClick?: () => void
  clickable?: boolean
  className?: string
  stageClassName?: string
  caption?: ReactNode
  style?: CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--light-x', `${((e.clientX - r.left) / r.width) * 100}%`)
    el.style.setProperty('--light-y', `${((e.clientY - r.top) / r.height) * 100}%`)
  }, [])

  const isBtn = clickable || !!onClick
  return (
    <div
      ref={ref}
      data-slot="ui-item"
      data-clickable={isBtn ? '' : undefined}
      data-card-lit=""
      role={isBtn ? 'button' : undefined}
      tabIndex={isBtn ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (isBtn && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onClick?.()
        }
      }}
      onPointerMove={onMove}
      className={cn('ui-item', className)}
      style={style}
    >
      <span className="ui-card-light" aria-hidden />
      {children && <div className={cn('ui-stage', stageClassName)}>{children}</div>}
      {caption && <div className="ui-caption">{caption}</div>}
    </div>
  )
}

/* ------------------------------------------------------------
 * CopyButton：复制按钮形变（复制 → 对勾）
 * ---------------------------------------------------------- */
export function CopyButton({
  text,
  label = '复制',
  copiedLabel = '已复制',
  className,
  onCopied,
}: {
  text: string
  label?: string
  copiedLabel?: string
  className?: string
  onCopied?: () => void
}) {
  const [done, setDone] = useState(false)
  const timer = useRef<number | null>(null)
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setDone(true)
    toast.success(copiedLabel)
    onCopied?.()
    timer.current = window.setTimeout(() => setDone(false), 1600)
  }, [text, copiedLabel, onCopied])

  return (
    <button type="button" onClick={copy} className={cn('pill', className)} aria-live="polite">
      <span className="grid h-4 w-4 place-items-center">
        {done ? <Check className="h-4 w-4 animate-[check-pop_.35s_cubic-bezier(.34,1.56,.64,1)_forwards]" /> : <Copy className="h-4 w-4" />}
      </span>
      <span className="min-w-[2.5em] text-left">{done ? copiedLabel : label}</span>
    </button>
  )
}

/* ------------------------------------------------------------
 * WaveBars：装饰波形（确定性伪随机，避免水合不一致）
 * ---------------------------------------------------------- */
export function WaveBars({ seed = 1, bars = 28, className }: { seed?: number; bars?: number; className?: string }) {
  const heights = Array.from({ length: bars }, (_, i) => {
    const v = Math.abs(Math.sin((i + 1) * (seed + 1.7) * 0.37)) * 0.75 + 0.2
    return Math.round(v * 100) / 100
  })
  return (
    <div className={cn('flex items-center gap-[3px]', className)} aria-hidden>
      {heights.map((h, i) => (
        <span key={i} className="w-[3px] rounded-full bg-current" style={{ height: `${8 + h * 26}px`, opacity: 0.25 + h * 0.55 }} />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------
 * BigStat：大数字统计
 * ---------------------------------------------------------- */
export function BigStat({ value, label, mono = true }: { value: string | number; label: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <div className={cn('text-[22px] leading-none font-semibold tracking-[-0.03em] sm:text-[26px]', mono && 'font-mono-tabular')}>{value}</div>
      <div className="mt-1 text-[11px] text-fg-3 sm:text-xs">{label}</div>
    </div>
  )
}

/* ------------------------------------------------------------
 * SiteFooter
 * ---------------------------------------------------------- */
export function SiteFooter({ note }: { note?: ReactNode }) {
  return (
    <footer className="mt-16 overflow-hidden border-t border-border">
      <div className="wrap flex flex-col gap-6 py-8 text-[13px] text-fg-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-[36em] leading-[1.75]">
          <p className="text-foreground">{SITE_NAME} · 真题听力 2016–2026</p>
          <p className="mt-1">
            听力真题原卷音频与逐句原文来自公开学习数据源，PDF 真题与解析来自夸克网盘公开分享，仅用于学习交流；笔试部分为专项训练题库，不对应某年真题。
          </p>
        </div>
        <div className="flex gap-8">
          <div className="grid gap-2">
            <strong className="text-[12px] font-semibold text-foreground">链接</strong>
            <a href={SITE_REPO} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">GitHub 仓库</a>
            <a href="https://www.bilibili.com/toy/NanguaEnglish/index.html" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">数据来源 · 南瓜英语</a>
          </div>
          {note && <div className="grid gap-2 content-start">{note}</div>}
        </div>
      </div>
      <div className="pointer-events-none select-none whitespace-nowrap px-[clamp(16px,5vw,76px)] text-[clamp(56px,15vw,220px)] font-semibold leading-[1.1] tracking-[-0.075em] text-foreground opacity-[0.08]" aria-hidden>
        {SITE_NAME}
      </div>
      <div className="wrap pb-6 pt-2 text-[11px] text-fg-3">© {new Date().getFullYear()} {SITE_NAME} · Built with Next.js</div>
    </footer>
  )
}
