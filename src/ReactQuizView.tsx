import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { reactQuestions } from './examples/reactQuestions'
import { useQueryParam } from './lib/useQueryParam'
import CodePanel from './components/CodePanel'
import Sidebar from './components/Sidebar'
import type { ReactNode } from 'react'

export default function ReactQuizView({ collapsed, onToggleSidebar }: { collapsed: boolean; onToggleSidebar: () => void }) {
  const [qId, setQId] = useQueryParam('q', reactQuestions[0].id)
  const [revealed, setRevealed] = useState(false)
  const q = useMemo(() => reactQuestions.find((x) => x.id === qId) || reactQuestions[0], [qId])

  const select = (id: string) => {
    setQId(id)
    setRevealed(false)
  }

  return (
    <div className="flex flex-1 gap-3">
      <Sidebar collapsed={collapsed} onToggle={onToggleSidebar} title="Questions">
        {reactQuestions.map((x, i) => {
          const on = x.id === q.id
          return (
            <button
              key={x.id}
              onClick={() => select(x.id)}
              className={`rounded-lg border px-2.5 py-2 text-left transition ${
                on ? 'border-sky-400/50 bg-sky-400/10' : 'border-white/8 bg-white/[0.02] hover:border-white/20'
              }`}
            >
              <div className={`text-[10px] font-semibold uppercase tracking-wide ${on ? 'text-sky-300' : 'text-slate-500'}`}>
                {String(i + 1).padStart(2, '0')} · {x.topic}
              </div>
              <div className={`text-[13px] font-medium leading-snug ${on ? 'text-white' : 'text-slate-300'}`}>{x.title}</div>
            </button>
          )
        })}
      </Sidebar>

      {/* code + answer */}
      <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="flex flex-col gap-3">
          <CodePanel code={q.code} activeLine={null} />
          {!revealed && (
            <button
              onClick={() => setRevealed(true)}
              className="rounded-lg bg-sky-500 px-3 py-2 text-sm font-semibold text-sky-950 transition hover:bg-sky-400"
            >
              Reveal output ▾
            </button>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <OutputBlock output={q.output} revealed={revealed} />
          <AnimatePresence>
            {revealed && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col gap-3"
              >
                <Card label="Answer" accent="text-sky-300" border="border-sky-400/25 bg-sky-400/[0.04]">
                  <span className="font-medium text-sky-50">{q.answer}</span>
                </Card>
                <Card label="Why" accent="text-slate-400" border="border-white/10 bg-white/[0.02]">
                  {q.why}
                </Card>
                <Card label="Fix / when to use" accent="text-emerald-300" border="border-emerald-400/20 bg-emerald-400/[0.04]">
                  {q.fix}
                </Card>
                <Card label="Interview takeaway" accent="text-amber-300" border="border-amber-400/20 bg-amber-400/[0.04]">
                  {q.takeaway}
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

function OutputBlock({ output, revealed }: { output: string[]; revealed: boolean }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/8 bg-[#0c1118]">
      <div className="flex items-baseline justify-between border-b border-white/8 px-3 py-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">Console output</h3>
        <span className="font-mono text-[10px] text-slate-500">stdout</span>
      </div>
      <div className="min-h-[80px] space-y-1 p-3 font-mono text-[12.5px]">
        {!revealed ? (
          <div className="flex h-full select-none items-center justify-center py-6 text-[12px] italic text-slate-600">
            predict it first — then reveal
          </div>
        ) : (
          output.map((line, i) => {
            const comment = line.trim().startsWith('//')
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08, type: 'spring', stiffness: 500, damping: 34 }}
                className="flex gap-2"
              >
                {comment ? (
                  <span className="text-slate-500">{line}</span>
                ) : (
                  <>
                    <span className="select-none text-sky-500/70">›</span>
                    <span className="text-slate-100">{line}</span>
                  </>
                )}
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  )
}

function Card({ label, accent, border, children }: { label: string; accent: string; border: string; children: ReactNode }) {
  return (
    <div className={`rounded-xl border p-3.5 ${border}`}>
      <div className={`mb-1 text-[10px] font-semibold uppercase tracking-wider ${accent}`}>{label}</div>
      <p className="text-[12.5px] leading-relaxed text-slate-300">{children}</p>
    </div>
  )
}
