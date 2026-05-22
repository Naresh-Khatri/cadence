import { AnimatePresence } from 'motion/react'
import TaskChip, { type ChipTask, type ChipTone } from './TaskChip'

/**
 * A labeled container that holds task chips. Chips animate in/out and — because
 * each chip keeps a stable layoutId across lanes — fly from one lane to another
 * when the simulator moves them between queues.
 */
export default function Lane({
  title,
  hint,
  tone,
  tasks,
  highlight,
  accent,
  fifo,
  className = '',
}: {
  title: string
  hint?: string
  tone: ChipTone
  tasks: ChipTask[]
  highlight?: boolean
  accent?: string
  fifo?: boolean
  className?: string
}) {
  return (
    <div
      className={`flex min-h-[78px] flex-col rounded-xl border bg-white/[0.02] p-3 transition-colors ${
        highlight ? `${accent} bg-white/[0.04]` : 'border-white/8'
      } ${className}`}
    >
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">{title}</h3>
        {hint && <span className="text-[10px] text-slate-500">{hint}</span>}
      </div>
      <div className="flex flex-1 flex-wrap content-start gap-1.5">
        <AnimatePresence mode="popLayout">
          {tasks.length === 0 ? (
            <span className="select-none self-center text-[11px] italic text-slate-600">empty</span>
          ) : (
            tasks.map((task) => <TaskChip key={task.id} task={task} tone={tone} />)
          )}
        </AnimatePresence>
      </div>
      {fifo && tasks.length > 1 && (
        <div className="mt-1.5 text-[9px] uppercase tracking-wide text-slate-600">← out · in →</div>
      )}
    </div>
  )
}
