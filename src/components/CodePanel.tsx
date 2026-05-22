import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { getHighlighter, THEME } from '../lib/highlighter'

interface Token {
  content: string
  color?: string
}

/**
 * Code viewer with a line-number gutter and an animated active-line highlight.
 * Syntax highlighting comes from Shiki: we tokenize to per-line token arrays
 * (rather than emitting Shiki's own <pre>) so we keep full control of the
 * gutter and the moving highlight bar.
 */
export default function CodePanel({ code, activeLine }: { code: string; activeLine: number | null }) {
  const [lineTokens, setLineTokens] = useState<Token[][] | null>(null)

  useEffect(() => {
    let alive = true
    getHighlighter().then((hl) => {
      const { tokens } = hl.codeToTokens(code, { lang: 'javascript', theme: THEME })
      if (alive) setLineTokens(tokens as Token[][])
    })
    return () => {
      alive = false
    }
  }, [code])

  const plainLines = code.split('\n')
  const count = plainLines.length

  return (
    <div className="overflow-hidden rounded-xl border border-white/8 bg-[#0c1118]">
      <div className="flex items-center gap-1.5 border-b border-white/8 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
        <span className="ml-2 font-mono text-[11px] text-slate-500">example.js</span>
      </div>
      <pre className="overflow-x-auto py-2 font-mono text-[12.5px] leading-relaxed">
        {Array.from({ length: count }).map((_, i) => {
          const n = i + 1
          const on = n === activeLine
          const tokens = lineTokens?.[i]
          return (
            <div key={n} className="relative flex">
              {on && (
                <motion.div
                  layoutId="line-highlight"
                  className="absolute inset-0 border-l-2 border-emerald-400 bg-emerald-400/10"
                  transition={{ type: 'spring', stiffness: 600, damping: 40 }}
                />
              )}
              <span className="relative w-9 shrink-0 select-none pr-3 text-right text-slate-600">{n}</span>
              <code className="relative pr-4">
                {tokens ? (
                  tokens.length ? (
                    tokens.map((t, j) => (
                      <span key={j} style={{ color: t.color }}>
                        {t.content}
                      </span>
                    ))
                  ) : (
                    ' '
                  )
                ) : (
                  <span className="text-slate-300">{plainLines[i] || ' '}</span>
                )}
              </code>
            </div>
          )
        })}
      </pre>
    </div>
  )
}
