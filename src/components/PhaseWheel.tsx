import { motion } from 'motion/react'
import { PHASES } from '../lib/simulator'

/** The libuv event-loop phases, in order. Highlights the active phase. */
export default function PhaseWheel({ phase, loopTurn }: { phase: string; loopTurn: number }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
      <div className="mb-2.5 flex items-baseline justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">libuv Event Loop</h3>
        <span className="text-[10px] text-slate-500">
          {phase === 'main' ? 'before loop' : phase === 'done' ? 'loop drained' : `turn ${loopTurn}`}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {PHASES.map((p, i) => {
          const on = p.key === phase
          return (
            <div key={p.key} className="flex items-center">
              <motion.div
                title={p.blurb}
                animate={{
                  backgroundColor: on ? 'rgba(52,211,153,0.18)' : 'rgba(255,255,255,0.02)',
                  borderColor: on ? 'rgba(52,211,153,0.6)' : 'rgba(255,255,255,0.08)',
                }}
                className="cursor-help rounded-md border px-2 py-1 text-[10px] font-medium"
              >
                <span className={on ? 'text-emerald-200' : 'text-slate-400'}>{p.label}</span>
              </motion.div>
              {i < PHASES.length - 1 && <span className="px-0.5 text-slate-600">→</span>}
            </div>
          )
        })}
        <span className="px-1 text-slate-600">↺</span>
      </div>
      <p className="mt-1.5 text-[10px] text-slate-500">
        Between every callback: drain <span className="text-rose-300">nextTick</span>, then{' '}
        <span className="text-emerald-300">microtasks</span>.
      </p>
    </div>
  )
}
