import { AnimatePresence, motion } from 'motion/react'

export default function Console({ lines }: { lines: string[] }) {
  return (
    <div className="flex flex-col rounded-xl border border-white/8 bg-[#0c1118]">
      <div className="flex items-baseline justify-between border-b border-white/8 px-3 py-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">Console output</h3>
        <span className="font-mono text-[10px] text-slate-500">stdout</span>
      </div>
      <div className="flex-1 space-y-1 p-3 font-mono text-[12px]">
        <AnimatePresence initial={false}>
          {lines.length === 0 ? (
            <span className="text-[11px] italic text-slate-600">(no output yet)</span>
          ) : (
            lines.map((l, i) => (
              <motion.div
                key={`${i}-${l}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                className="flex gap-2"
              >
                <span className="select-none text-emerald-500/70">›</span>
                <span className="text-slate-200">{l}</span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
