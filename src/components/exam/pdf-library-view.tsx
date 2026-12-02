'use client'

// 真题资料页（参照 NanguaEnglish resources 页完整实现）
// - 免费资料：本站已收录的 53 份六级真题 PDF（2015-2026，真题/解析/合并版），
//   站内流式在线阅读 + 下载，并保留夸克网盘原始分享链接（复制/在浏览器打开）
// - 资料来源说明：PDF / 音频 / 笔试题库的出处与版权提示

import { useMemo, useState } from 'react'
import { useExamStore } from '@/lib/store'
import { realExamPdfs, realPdfStats, type RealExamPdf } from '@/lib/real-exam-pdfs'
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
  Search,
  FileText,
  ExternalLink,
  Download,
  Link2,
  Copy,
  CheckCircle2,
  FolderOpen,
  RefreshCcw,
} from 'lucide-react'

const QUARK_SHARE_URL = 'https://pan.quark.cn/s/67a2c6dcf10b'

const DOC_TYPE_LABELS: Record<RealExamPdf['docType'], { label: string; cls: string }> = {
  questions: { label: '真题', cls: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' },
  analysis: { label: '解析', cls: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800' },
  combined: { label: '真题+答案', cls: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800' },
  other: { label: '资料', cls: 'bg-muted text-muted-foreground' },
}

function seasonLabel(season: RealExamPdf['season']): string {
  if (season === 'June') return '6 月'
  if (season === 'December') return '12 月'
  if (season === 'March') return '3 月'
  return ''
}

export function PdfLibraryView() {
  const goHome = useExamStore((s) => s.goHome)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'questions' | 'analysis' | 'combined'>('all')
  const [showQuarkDialog, setShowQuarkDialog] = useState(false)
  const [copied, setCopied] = useState(false)

  // 按年份+场次分组（倒序，最新在前）
  const groups = useMemo(() => {
    const map = new Map<string, RealExamPdf[]>()
    for (const p of realExamPdfs) {
      if (filter !== 'all' && p.docType !== filter) continue
      if (search.trim()) {
        const q = search.trim().toLowerCase()
        if (
          !p.filename.toLowerCase().includes(q) &&
          !(`${p.year}年${seasonLabel(p.season)}`).includes(search.trim())
        ) {
          continue
        }
      }
      const key = `${p.year ?? '未知'} 年 ${seasonLabel(p.season) || '未知'}`
      const arr = map.get(key) || []
      arr.push(p)
      map.set(key, arr)
    }
    // 组内按 setNumber 排（合并版最后）
    for (const [k, arr] of map) {
      arr.sort((a, b) => (a.setNumber ?? 9) - (b.setNumber ?? 9))
      map.set(k, arr)
    }
    // 组间按年份倒序
    return Array.from(map.entries()).sort((a, b) => {
      const yearA = parseInt(a[0])
      const yearB = parseInt(b[0])
      if (yearA !== yearB) return yearB - yearA
      // 同年：6月在12月之后（更新）→ 6月靠前
      return a[0].includes('6 月') ? -1 : 1
    })
  }, [search, filter])

  const copyShareLink = async () => {
    let ok = false
    try {
      await navigator.clipboard.writeText(QUARK_SHARE_URL)
      ok = true
    } catch {
      // 剪贴板 API 不可用（如未授权环境）→ 回退到 execCommand
      try {
        const ta = document.createElement('textarea')
        ta.value = QUARK_SHARE_URL
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        ok = document.execCommand('copy')
        document.body.removeChild(ta)
      } catch {
        ok = false
      }
    }
    setCopied(ok)
    if (ok) setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* 顶栏 */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center gap-2 sm:gap-3">
          <Button variant="ghost" size="sm" onClick={goHome} className="gap-1 shrink-0">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">首页</span>
          </Button>
          <h1 className="text-sm sm:text-base font-semibold truncate flex-1 text-center">真题资料</h1>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowQuarkDialog(true)}
              className="gap-1"
              title="夸克网盘原始分享链接"
            >
              <Link2 className="w-4 h-4" />
              <span className="hidden sm:inline">网盘链接</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex-1 py-6">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl space-y-6">
          {/* 搜索 + 筛选 */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索资料标题或年份，如 2026、真题、解析"
                className="w-full h-10 pl-9 pr-3 rounded-lg border bg-background text-sm outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div className="flex rounded-lg border overflow-hidden shrink-0">
              {([
                ['all', '全部'],
                ['questions', '真题'],
                ['analysis', '解析'],
                ['combined', '真题+答案'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    filter === key ? 'bg-emerald-600 text-white' : 'hover:bg-muted'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* 免费资料 */}
          <section>
            <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
              <h2 className="flex items-center gap-2 font-bold">
                <FileText className="w-5 h-5 text-emerald-600" />
                免费资料 · 大学英语六级真题 PDF
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold border border-emerald-200 dark:border-emerald-800">
                <RefreshCcw className="w-3 h-3" /> 持续更新 · 更新至 2026 年 6 月
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-prose mb-4">
              共 {realPdfStats.totalFiles} 份 PDF（约 {realPdfStats.totalSizeMB.toFixed(0)}MB），覆盖{' '}
              {realPdfStats.yearsCovered[realPdfStats.yearsCovered.length - 1]}–
              {realPdfStats.yearsCovered[0]} 年历年真题与答案解析。站内可直接在线阅读（流式加载）或下载打印。
            </p>

            {groups.length === 0 && (
              <Card className="p-10 text-center text-sm text-muted-foreground">没有找到匹配的资料</Card>
            )}

            <div className="space-y-4">
              {groups.map(([groupLabel, pdfs]) => (
                <Card key={groupLabel} className="overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 bg-muted/40 border-b border-border/60">
                    <FolderOpen className="w-4 h-4 text-emerald-600" />
                    <span className="font-semibold text-sm">{groupLabel}</span>
                    <Badge variant="outline" className="text-[10px] font-mono-tabular">
                      {pdfs.length} 份
                    </Badge>
                  </div>
                  <div className="divide-y divide-border/40">
                    {pdfs.map((p) => {
                      const dt = DOC_TYPE_LABELS[p.docType]
                      return (
                        <div key={p.relativePath} className="flex items-center gap-3 px-4 py-3">
                          <div className="w-10 h-12 rounded-md bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-950 dark:to-teal-950 border border-emerald-200/60 dark:border-emerald-900 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-sm font-medium truncate max-w-full">{p.filename}</span>
                              {p.setNumber && (
                                <Badge variant="outline" className={`text-[9px] shrink-0 ${dt.cls}`}>
                                  第 {p.setNumber} 套
                                </Badge>
                              )}
                              {!p.setNumber && (
                                <Badge variant="outline" className={`text-[9px] shrink-0 ${dt.cls}`}>
                                  {dt.label}
                                </Badge>
                              )}
                            </div>
                            <p className="text-[11px] text-muted-foreground font-mono-tabular mt-0.5">
                              {p.sizeMB.toFixed(2)} MB · {p.docType === 'questions' ? '真题卷' : p.docType === 'analysis' ? '答案解析' : p.docType === 'combined' ? '真题含答案' : '参考资料'}
                            </p>
                          </div>
                          <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0">
                            <Button variant="outline" size="sm" className="gap-1">
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">在线阅读</span>
                              <span className="sm:hidden">阅读</span>
                            </Button>
                          </a>
                          <a href={`${p.url}?download`} download className="inline-flex shrink-0">
                            <Button variant="ghost" size="sm" className="gap-1">
                              <Download className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">下载</span>
                            </Button>
                          </a>
                        </div>
                      )
                    })}
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* 资料与数据来源说明 */}
          <section>
            <div className="mb-3">
              <div className="eyebrow mb-1.5">SOURCES · 资料来源</div>
              <h2 className="display text-[22px] sm:text-[26px]">资料从哪里来</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { title: '六级真题与解析 PDF', desc: '来自夸克网盘公开分享「英语六级历年真题答案更新至 2026 年 6 月」，共 53 份，站内流式阅读。' },
                { title: '听力音频与逐句原文', desc: '来自公开学习数据源「南瓜英语」，2016–2026 年每场真题的真实音频与小数秒级逐句时间戳。' },
                { title: '笔试专项题库', desc: '阅读 / 选词 / 匹配 / 翻译 / 写作为本站专项训练素材，按组轮换，不对应某一年真题原卷。' },
              ].map((item) => (
                <Card key={item.title} className="gap-2 p-4">
                  <h3 className="text-[14px] font-[630] leading-snug">{item.title}</h3>
                  <p className="text-[12px] leading-[1.7] text-muted-foreground font-prose">{item.desc}</p>
                </Card>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-[1.7] text-muted-foreground">
              所有真题内容仅用于学习交流，版权归原作者与出版机构所有；如有异议请联系删除。
            </p>
          </section>
        </div>
      </div>

      {/* 夸克网盘链接弹窗 */}
      <Dialog open={showQuarkDialog} onOpenChange={setShowQuarkDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-emerald-600" /> 资料链接
            </DialogTitle>
            <DialogDescription>
              原始夸克网盘分享（英语六级历年真题答案，更新至 2026 年 6 月）。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-muted/50 border break-all font-mono-tabular text-xs">
              {QUARK_SHARE_URL}
            </div>
            <div className="flex gap-2">
              <Button onClick={copyShareLink} variant="outline" className="flex-1 gap-1.5">
                {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {copied ? '已复制' : '复制链接'}
              </Button>
              <a href={QUARK_SHARE_URL} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex">
                <Button className="w-full gap-1.5">
                  <ExternalLink className="w-4 h-4" /> 在浏览器打开
                </Button>
              </a>
            </div>
            <p className="text-xs text-muted-foreground font-prose">
              B 站 APP 内可复制链接到夸克网盘打开；网页端点击在浏览器打开即可保存。
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
