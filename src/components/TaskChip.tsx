import { motion } from 'motion/react'

export type ChipTone = 'timer' | 'io' | 'check' | 'nextTick' | 'micro' | 'stack'

export interface ChipTask {
  id: string
  label: string
  kind?: 'timer' | 'io'
  delay?: number
}

const TONE: Record<ChipTone, { ring: string; bg: string; text: string; dot: string }> = {
  timer: { ring: 'ring-amber-400/40', bg: 'bg-amber-400/10', text: 'text-amber-200', dot: 'bg-amber-400' },
  io: { ring: 'ring-sky-400/40', bg: 'bg-sky-400/10', text: 'text-sky-200', dot: 'bg-sky-400' },
  check: { ring: 'ring-violet-400/40', bg: 'bg-violet-400/10', text: 'text-violet-200', dot: 'bg-violet-400' },
  nextTick: { ring: 'ring-rose-400/40', bg: 'bg-rose-400/10', text: 'text-rose-200', dot: 'bg-rose-400' },
  micro: { ring: 'ring-emerald-400/40', bg: 'bg-emerald-400/10', text: 'text-emerald-200', dot: 'bg-emerald-400' },
  stack: { ring: 'ring-slate-300/40', bg: 'bg-slate-200/10', text: 'text-slate-100', dot: 'bg-slate-200' },
}

export default function TaskChip({ task, tone, active }: { task: ChipTask; tone: ChipTone; active?: boolean }) {
  const t = TONE[tone] || TONE.stack
  return (
    <motion.div
      layout
      layoutId={task.id}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{
        opacity: 1,
        scale: active ? 1.04 : 1,
        boxShadow: active ? '0 0 0 2px rgba(255,255,255,0.5), 0 8px 24px rgba(0,0,0,0.4)' : '0 1px 2px rgba(0,0,0,0.3)',
      }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 480, damping: 34 }}
      className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium ring-1 ${t.ring} ${t.bg} ${t.text} backdrop-blur-sm`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} />
      <span className="truncate font-mono">{task.label}</span>
      {task.delay !== undefined && task.kind === 'timer' && (
        <span className="ml-auto rounded bg-black/30 px-1 text-[10px] tabular-nums opacity-80">{task.delay}ms</span>
      )}
    </motion.div>
  )
}
