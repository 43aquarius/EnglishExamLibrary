'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BookOpen, Quote, Sparkles, ChevronDown, ChevronUp } from 'lucide-react'
import type { VocabularyItem, GoodSentence } from '@/lib/types'

interface AnalysisPanelProps {
  vocabulary: VocabularyItem[]
  goodSentences: GoodSentence[]
  label?: string
}

export function AnalysisPanel({ vocabulary, goodSentences, label = '文章' }: AnalysisPanelProps) {
  const [expanded, setExpanded] = useState(false)

  if (vocabulary.length === 0 && goodSentences.length === 0) return null

  return (
    <Card className="overflow-hidden border-border dark:border-border">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-3 bg-gradient-to-r from-muted to-muted dark:from-muted dark:to-muted hover:from-muted hover:to-muted dark:hover:from-muted dark:hover:to-muted transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-foreground flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-background" />
          </div>
          <div className="text-left">
            <div className="text-xs font-mono-tabular text-fg-3 dark:text-fg-3">
              {label} 好词好句分析
            </div>
            <div className="text-[10px] text-muted-foreground">
              {vocabulary.length} 个好词 · {goodSentences.length} 个好句
            </div>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <div className="p-4 space-y-4 animate-fade-up">
          {/* 好词 */}
          {vocabulary.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-fg-3 dark:text-fg-3 font-mono-tabular">
                <BookOpen className="w-3.5 h-3.5" />
                好词分析 KEY VOCABULARY
              </div>
              <div className="space-y-2">
                {vocabulary.map((v, i) => (
                  <div key={i} className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm p-2 rounded bg-muted/40">
                    <span className="font-bold font-mono text-fg-3 dark:text-fg-3">{v.word}</span>
                    <span className="text-xs text-muted-foreground font-mono-tabular">{v.phonetic}</span>
                    <span className="text-xs text-success dark:text-success font-semibold">{v.pos}</span>
                    <span className="text-foreground/80">{v.meaning}</span>
                    <div className="w-full text-xs text-muted-foreground font-prose italic mt-0.5 pl-2 border-l-2 border-border dark:border-border">
                      e.g. {v.example}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* 好句 */}
          {goodSentences.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-warning dark:text-warning font-mono-tabular">
                <Quote className="w-3.5 h-3.5" />
                好句赏析 GOOD SENTENCES
              </div>
              <div className="space-y-3">
                {goodSentences.map((s, i) => (
                  <div key={i} className="p-3 rounded bg-muted/40 border-l-4 border-warning dark:border-warning">
                    <p className="font-prose text-sm text-foreground leading-relaxed mb-1">
                      <span className="text-warning dark:text-warning mr-1">"</span>
                      {s.en}
                      <span className="text-warning dark:text-warning ml-1">"</span>
                    </p>
                    <p className="text-xs text-muted-foreground font-prose mb-2">{s.cn}</p>
                    <div className="text-xs text-foreground/70 bg-warning/15 dark:bg-warning/15 p-2 rounded font-prose leading-relaxed">
                      <span className="font-semibold text-warning dark:text-warning">句型分析：</span>
                      {s.analysis}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
