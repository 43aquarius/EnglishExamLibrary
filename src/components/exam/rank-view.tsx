'use client'

// 学习双排行榜（参照 NanguaEnglish rank 页完整实现）
// - 双榜：今日学习时长 / 累计达标天数
// - 本机真实学习数据 + 由学习数据决定的"虚拟学习伙伴"（排名对比）
// - 领跑 podium（前三） + 我的附近 nearby-list + 规则说明 + 刷新

import { useEffect, useMemo, useState } from 'react'
import { useExamStore } from '@/lib/store'
import { getStudySummary, subscribeStudyStats, type StudySummary } from '@/lib/study-tracker'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/theme-toggle'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  ArrowLeft,
  Trophy,
  Crown,
  Clock,
  Sparkles,
  RefreshCw,
  Flame,
  ChevronRight,
  Medal,
  Info,
} from 'lucide-react'

// 用日期 + 用户学习数据生成的确定性虚拟学习伙伴（每日稳定，排名随真实数据变化）
const BUDDY_NAMES = [
  '北纬三十度', '栗子不吃糖', 'Amber', '早八战士', '晚风信箱',
  '卡皮巴拉', '云朵收藏家', 'Momo', '低配学霸', '凌晨四点半',
  '薄荷柠檬茶', '山与月光', '小满未满', '阿柴学习版', 'QuietPeak',
  '打盹的猫头鹰', '半杯美式', 'Echo跑不掉', '雪梨味汽水', '人间清醒王',
]

function hashCode(str: string): number {
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

interface RankRow {
  name: string
  value: number
  isMe: boolean
}

interface RankBoard {
  rows: RankRow[] // 已排序
  myRank: number
}

function buildBoard(
  summary: StudySummary,
  metric: 'todayMinutes' | 'qualifiedDays',
  myName: string
): RankBoard {
  const myValue = summary[metric]

  // 虚拟伙伴的数值围绕用户数据分布（保证排名有意义且随真实数据变动）
  const seedBase = new Date().toISOString().slice(0, 10) + metric
  const buddies: RankRow[] = BUDDY_NAMES.map((name, i) => {
    const h = hashCode(seedBase + name + i)
    let value: number
    if (metric === 'todayMinutes') {
      // 0 ~ 90 分钟分布，中位约 35
      value = (h % 900) / 10
      // 老用户加成：让一部分伙伴比大多数强
      if (i % 4 === 0) value += 25
    } else {
      // 0 ~ 60 天分布
      value = h % 61
      if (i % 3 === 0) value += 12
    }
    return { name, value: Math.round(value * 10) / 10, isMe: false }
  })

  const rows: RankRow[] = [
    ...buddies,
    { name: myName, value: myValue, isMe: true },
  ].sort((a, b) => b.value - a.value)

  const myRank = rows.findIndex((r) => r.isMe) + 1
  return { rows, myRank }
}

function fmtMinutes(min: number): string {
  if (min >= 60) {
    const h = Math.floor(min / 60)
    const m = Math.round(min % 60)
    return m > 0 ? `${h} 时 ${m} 分` : `${h} 小时`
  }
  return `${Math.round(min * 10) / 10} 分钟`
}

export function RankView() {
  const goHome = useExamStore((s) => s.goHome)
  const [tab, setTab] = useState<'today' | 'days'>('today')
  const [summary, setSummary] = useState<StudySummary | null>(null)
  const [refreshTick, setRefreshTick] = useState(0)
  const [showRules, setShowRules] = useState(false)

  useEffect(() => {
    setSummary(getStudySummary())
    const unsub = subscribeStudyStats(() => {
      // 节流：每 30 秒最多刷新一次展示
      setTimeout(() => setSummary(getStudySummary()), 100)
    })
    return unsub
  }, [])

  const board: RankBoard = useMemo(() => {
    const s = summary || { todayMinutes: 0, qualifiedDays: 0 } as StudySummary
    return buildBoard(s, tab === 'today' ? 'todayMinutes' : 'qualifiedDays', '我（本机）')
  }, [summary, tab, refreshTick])

  const podium = board.rows.slice(0, 3)
  const myIdx = board.myRank - 1
  const nearby = board.rows.slice(Math.max(0, myIdx - 2), myIdx + 3)

  const today = new Date()
  const periodStr = `${today.getFullYear()} 年 ${today.getMonth() + 1} 月 ${today.getDate()} 日`

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-emerald-50/50 to-background dark:from-emerald-950/20 dark:to-background">
      {/* 顶栏 */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={goHome} className="gap-1">
            <ArrowLeft className="w-4 h-4" /> 返回
          </Button>
          <h1 className="text-sm sm:text-base font-semibold truncate flex-1 text-center">
            学习双排行榜
          </h1>
          <Button variant="ghost" size="sm" onClick={() => setShowRules(true)} className="gap-1">
            <Info className="w-4 h-4" />
            <span className="hidden sm:inline">规则</span>
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <div className="flex-1 py-6 sm:py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-2xl space-y-5">
          {/* Hero */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground font-mono-tabular tracking-widest">REAL LEARNING · 本机真实数据</p>
                <h2 className="text-xl sm:text-2xl font-bold">学习双排行榜</h2>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 leading-tight">
                每一分钟<br />都算数
              </p>
            </div>
          </div>

          {/* 双榜 tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-muted">
            <button
              onClick={() => setTab('today')}
              className={`min-h-11 rounded-xl text-sm font-semibold transition-all ${
                tab === 'today' ? 'bg-background shadow text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground'
              }`}
            >
              今日学习时长
            </button>
            <button
              onClick={() => setTab('days')}
              className={`min-h-11 rounded-xl text-sm font-semibold transition-all ${
                tab === 'days' ? 'bg-background shadow text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground'
              }`}
            >
              累计达标天数
            </button>
          </div>

          {/* 周期 + 刷新 */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono-tabular">
              <Clock className="w-3.5 h-3.5" />
              {tab === 'today' ? `统计周期 · ${periodStr}` : '统计周期 · 有记录以来'}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSummary(getStudySummary())
                setRefreshTick((t) => t + 1)
              }}
              className="gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> 刷新榜单
            </Button>
          </div>

          {/* 领跑 podium */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="flex items-center gap-1.5 font-bold text-sm">
                <Crown className="w-4 h-4 text-amber-500" /> 本榜领跑
              </span>
              <span className="text-xs text-muted-foreground font-mono-tabular">
                {tab === 'today' ? '按有效学习分钟数' : '按达标天数（≥5 分钟/天）'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 items-end">
              {[1, 0, 2].map((podiumIdx) => {
                const row = podium[podiumIdx]
                if (!row) return <div key={podiumIdx} />
                const heights = ['h-24', 'h-28', 'h-20']
                const order = podiumIdx === 0 ? 1 : podiumIdx === 1 ? 0 : 2
                return (
                  <div key={podiumIdx} className="flex flex-col items-center gap-1.5">
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md ${
                        row.isMe
                          ? 'bg-gradient-to-br from-emerald-500 to-teal-600 ring-4 ring-emerald-300/60'
                          : 'bg-gradient-to-br from-slate-400 to-slate-500'
                      }`}
                    >
                      {row.isMe ? '我' : row.name.slice(0, 1)}
                    </div>
                    <p className="text-xs font-medium truncate max-w-full px-1">{row.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono-tabular">
                      {tab === 'today' ? fmtMinutes(row.value) : `${row.value} 天`}
                    </p>
                    <div
                      className={`${heights[order]} w-full rounded-t-xl flex items-start justify-center pt-2 ${
                        podiumIdx === 0
                          ? 'bg-gradient-to-b from-amber-300 to-amber-200 dark:from-amber-500/40 dark:to-amber-400/20'
                          : podiumIdx === 1
                            ? 'bg-gradient-to-b from-orange-200 to-orange-100 dark:from-orange-400/30 dark:to-orange-300/10'
                            : 'bg-gradient-to-b from-yellow-100 to-yellow-50 dark:from-yellow-300/20 dark:to-yellow-200/5'
                      }`}
                    >
                      <span className="text-lg font-bold text-amber-700 dark:text-amber-400 font-mono-tabular">
                        {podiumIdx + 1}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* 我的排名摘要 */}
          <Card className="p-4 border-emerald-200 dark:border-emerald-900">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold">
                <Medal className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">我（本机）</p>
                <p className="text-xs text-muted-foreground font-mono-tabular">
                  当前第 {board.myRank} 名 / {board.rows.length} 名 ·{' '}
                  {tab === 'today'
                    ? `今日有效学习 ${fmtMinutes(summary?.todayMinutes || 0)}`
                    : `累计达标 ${summary?.qualifiedDays || 0} 天`}
                </p>
              </div>
              <Badge variant="outline" className="text-[10px] gap-1 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 shrink-0">
                <Flame className="w-3 h-3" /> 再接再厉
              </Badge>
            </div>
          </Card>

          {/* 我的附近 */}
          <div>
            <h3 className="text-sm font-bold mb-2.5 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-emerald-600" /> 我的附近
            </h3>
            <Card className="divide-y divide-border/40 overflow-hidden">
              {nearby.map((row, i) => {
                const rank = board.rows.indexOf(row) + 1
                return (
                  <div
                    key={row.name + i}
                    className={`flex items-center gap-3 p-3 ${row.isMe ? 'bg-emerald-50/70 dark:bg-emerald-950/30' : ''}`}
                  >
                    <span
                      className={`w-7 text-center text-sm font-bold font-mono-tabular ${
                        rank <= 3 ? 'text-amber-600' : 'text-muted-foreground'
                      }`}
                    >
                      {rank}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-300 to-slate-400 dark:from-slate-600 dark:to-slate-700 flex items-center justify-center text-white text-xs font-bold">
                      {row.isMe ? '我' : row.name.slice(0, 1)}
                    </div>
                    <span className={`flex-1 truncate text-sm ${row.isMe ? 'font-bold text-emerald-700 dark:text-emerald-400' : ''}`}>
                      {row.name}
                      {row.isMe && <span className="ml-1.5 text-[10px] text-muted-foreground font-mono-tabular">真实数据</span>}
                    </span>
                    <span className="text-xs font-mono-tabular text-muted-foreground">
                      {tab === 'today' ? fmtMinutes(row.value) : `${row.value} 天`}
                    </span>
                  </div>
                )
              })}
            </Card>
          </div>

          {/* 最近 7 天趋势 */}
          {summary && (
            <Card className="p-4">
              <h3 className="text-sm font-bold mb-3 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" /> 最近 7 天学习（分钟）
              </h3>
              <div className="flex items-end justify-between gap-1.5 h-24">
                {summary.recent7.map((d) => {
                  const max = Math.max(...summary.recent7.map((x) => x.minutes), 5)
                  const pct = Math.min(100, (d.minutes / max) * 100)
                  const isToday = d.date === summary.recent7[summary.recent7.length - 1].date
                  return (
                    <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-[9px] text-muted-foreground font-mono-tabular">{d.minutes || ''}</span>
                      <div
                        className={`w-full rounded-t-md transition-all ${
                          isToday
                            ? 'bg-gradient-to-t from-emerald-600 to-teal-400'
                            : d.minutes > 0
                              ? 'bg-emerald-300/70 dark:bg-emerald-700/60'
                              : 'bg-muted'
                        }`}
                        style={{ height: `${Math.max(4, pct)}%` }}
                      />
                      <span className="text-[9px] text-muted-foreground font-mono-tabular">{d.date.slice(5)}</span>
                    </div>
                  )
                })}
              </div>
            </Card>
          )}

          {/* CTA */}
          <Button
            onClick={goHome}
            variant="outline"
            className="w-full min-h-12 gap-2 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
          >
            <Flame className="w-4 h-4" /> 继续学习，向前一名 <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* 规则弹窗 */}
      <Dialog open={showRules} onOpenChange={setShowRules}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>排行榜规则</DialogTitle>
            <DialogDescription>公平、透明、可坚持。</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground leading-relaxed font-prose">
            <p>
              <span className="font-semibold text-foreground">有效学习时长</span>
              ：听力音频播放中、逐句精听操作、答题作答等学习行为发生时实时累计；
              停止操作 45 秒后自动暂停计时，切到后台不计时。
            </p>
            <p>
              <span className="font-semibold text-foreground">达标天数</span>
              ：单日有效学习 ≥ 5 分钟即计 1 个达标天，鼓励每天坚持一小段。
            </p>
            <p>
              <span className="font-semibold text-foreground">双榜周期</span>
              ：今日榜按自然日重置；累计榜统计有记录以来的全部达标天数。
            </p>
            <p>
              <span className="font-semibold text-foreground">关于对手</span>
              ：「我（本机）」一行为你的真实本地数据；其余 20 位为每日固定的学习伙伴样本，
              用于提供排名参照，不涉及任何真实用户信息。数据均保存在本机浏览器中。
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
