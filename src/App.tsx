import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import EventLoopView from './EventLoopView'
import ReactQuizView from './ReactQuizView'
import { useQueryParam } from './lib/useQueryParam'

const MODES = [
  { id: 'eventloop', label: 'Event Loop' },
  { id: 'react', label: 'React Output Quiz' },
]

export default function App() {
  const [rawMode, setMode] = useQueryParam('mode', 'eventloop')
  const mode = MODES.some((m) => m.id === rawMode) ? rawMode : 'eventloop'
  const [collapsed, setCollapsed] = useState(false)
  const toggleSidebar = () => setCollapsed((c) => !c)

  return (
    <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-3 px-5 py-4">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-baseline gap-2 text-lg font-semibold tracking-tight text-white">
          <span className="text-emerald-400">Cadence</span>
          <span className="text-[11px] font-normal text-slate-500">JS internals, step by step</span>
        </h1>

        <nav className="flex gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {MODES.map((m) => {
            const on = m.id === mode
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`relative rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                  on ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="mode-pill"
                    className="absolute inset-0 rounded-lg bg-emerald-500/20 ring-1 ring-emerald-400/50"
                    transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                  />
                )}
                <span className="relative">{m.label}</span>
              </button>
            )
          })}
        </nav>
      </header>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="flex flex-1 flex-col"
        >
          {mode === 'eventloop' ? (
            <EventLoopView collapsed={collapsed} onToggleSidebar={toggleSidebar} />
          ) : (
            <ReactQuizView collapsed={collapsed} onToggleSidebar={toggleSidebar} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
