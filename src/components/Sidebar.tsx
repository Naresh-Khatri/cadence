import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'

/** Collapsible left rail that holds the problem list for the active mode. */
export default function Sidebar({
  collapsed,
  onToggle,
  title,
  children,
}: {
  collapsed: boolean
  onToggle: () => void
  title: string
  children: ReactNode
}) {
  return (
    <motion.aside
      animate={{ width: collapsed ? 42 : 250 }}
      transition={{ type: 'spring', stiffness: 420, damping: 38 }}
      className="flex shrink-0 flex-col overflow-hidden rounded-xl border border-white/8 bg-white/[0.02]"
    >
      <div className="flex items-center justify-between border-b border-white/8 px-2 py-2">
        {!collapsed && (
          <span className="truncate pl-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</span>
        )}
        <button
          onClick={onToggle}
          title={collapsed ? 'Expand problems' : 'Collapse problems'}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          {collapsed ? '»' : '«'}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="flex flex-col gap-1.5 overflow-y-auto p-2"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  )
}
