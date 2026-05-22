import { AnimatePresence, motion } from 'motion/react'
import type { Frame } from '../lib/simulator'

/** V8 call stack — LIFO. Frames stack upward; the top frame is what's running. */
export default function CallStack({ frames, active }: { frames: Frame[]; active: boolean }) {
  return (
    <div className={`flex flex-col rounded-xl border p-3 transition-colors ${active ? 'border-slate-300/40 bg-white/[0.04]' : 'border-white/8 bg-white/[0.02]'}`}>
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">Call Stack</h3>
        <span className="text-[10px] text-slate-500">V8 · LIFO</span>
      </div>
      <div className="flex flex-1 flex-col-reverse justify-end gap-1.5">
        <AnimatePresence mode="popLayout">
          {frames.length === 0 ? (
            <span className="select-none py-3 text-center text-[11px] italic text-slate-600">stack empty</span>
          ) : (
            frames.map((f, i) => (
              <motion.div
                key={f.id || `${f.label}-${i}`}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: i === frames.length - 1 ? 1.02 : 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                className={`rounded-lg px-3 py-2 font-mono text-xs ring-1 ${
                  i === frames.length - 1
                    ? 'bg-emerald-400/15 text-emerald-100 ring-emerald-400/50'
                    : 'bg-slate-200/5 text-slate-300 ring-white/10'
                }`}
              >
                {f.label}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
