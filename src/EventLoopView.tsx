import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { examples } from './examples'
import { run, type Tone } from './lib/simulator'
import { useQueryParam } from './lib/useQueryParam'
import CallStack from './components/CallStack'
import Lane from './components/Lane'
import PhaseWheel from './components/PhaseWheel'
import CodePanel from './components/CodePanel'
import Console from './components/Console'
import Controls from './components/Controls'
import Sidebar from './components/Sidebar'

const TONE_BAR: Record<Tone, string> = {
  run: 'border-emerald-400 text-emerald-100',
  schedule: 'border-sky-400 text-sky-100',
  drain: 'border-rose-400 text-rose-100',
  phase: 'border-amber-400 text-amber-100',
  log: 'border-violet-400 text-violet-100',
  neutral: 'border-slate-500 text-slate-200',
}

export default function EventLoopView({ collapsed, onToggleSidebar }: { collapsed: boolean; onToggleSidebar: () => void }) {
  const [exId, setExId] = useQueryParam('ex', examples[0].id)
  const example = useMemo(() => examples.find((e) => e.id === exId) || examples[0], [exId])
  const snapshots = useMemo(() => run(example.program), [example])

  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1000)

  useEffect(() => {
    setStep(0)
    setPlaying(false)
  }, [exId])

  useEffect(() => {
    if (!playing) return
    if (step >= snapshots.length - 1) {
      setPlaying(false)
      return
    }
    const id = setTimeout(() => setStep((s) => Math.min(s + 1, snapshots.length - 1)), speed)
    return () => clearTimeout(id)
  }, [playing, step, speed, snapshots.length])

  const snap = snapshots[step]
  const total = snapshots.length

  const onPlayPause = () => {
    if (step >= total - 1) setStep(0)
    setPlaying((p) => !p)
  }

  return (
    <div className="flex flex-1 gap-3">
      <Sidebar collapsed={collapsed} onToggle={onToggleSidebar} title="Examples">
        {examples.map((e) => {
          const on = e.id === example.id
          return (
            <button
              key={e.id}
              onClick={() => setExId(e.id)}
              className={`rounded-lg border px-2.5 py-2 text-left transition ${
                on ? 'border-emerald-400/50 bg-emerald-400/10' : 'border-white/8 bg-white/[0.02] hover:border-white/20'
              }`}
            >
              <div className={`text-[10px] font-semibold uppercase tracking-wide ${on ? 'text-emerald-300' : 'text-slate-500'}`}>{e.level}</div>
              <div className={`text-[13px] font-medium leading-snug ${on ? 'text-white' : 'text-slate-300'}`}>{e.title}</div>
            </button>
          )
        })}
      </Sidebar>

      <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,440px)_1fr]">
        {/* LEFT */}
        <div className="flex flex-col gap-3">
          <CodePanel code={example.code} activeLine={snap.line} />
          <Controls
            step={step}
            total={total}
            playing={playing}
            speed={speed}
            onPlayPause={onPlayPause}
            onStep={() => setStep((s) => Math.min(s + 1, total - 1))}
            onBack={() => setStep((s) => Math.max(s - 1, 0))}
            onReset={() => { setStep(0); setPlaying(false) }}
            onSeek={(v) => { setPlaying(false); setStep(v) }}
            onSpeed={setSpeed}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className={`rounded-xl border-l-[3px] bg-white/[0.03] px-4 py-3 text-[13px] leading-relaxed ${TONE_BAR[snap.tone] || TONE_BAR.neutral}`}
            >
              {snap.caption}
            </motion.div>
          </AnimatePresence>

          <Console lines={snap.console} />

          <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-3.5">
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">Interview takeaway</div>
            <p className="text-[12.5px] leading-relaxed text-amber-100/80">{example.interview}</p>
          </div>
        </div>

        {/* RIGHT */}
        <LayoutGroup>
          <div className="flex flex-col gap-3">
            <PhaseWheel phase={snap.phase} loopTurn={snap.loopTurn} />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <CallStack frames={snap.callStack} active={snap.callStack.length > 0} />
              <Lane
                title="Web / C++ APIs"
                hint="timers & I/O in flight"
                tone="timer"
                tasks={snap.webApis}
                highlight={snap.phase === 'main' && snap.webApis.length > 0}
                accent="border-amber-400/40"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Lane title="Timers queue" hint="setTimeout" tone="timer" fifo tasks={snap.queues.timers} highlight={snap.phase === 'timers'} accent="border-amber-400/50" />
              <Lane title="Poll queue" hint="I/O callbacks" tone="io" fifo tasks={snap.queues.poll} highlight={snap.phase === 'poll'} accent="border-sky-400/50" />
              <Lane title="Check queue" hint="setImmediate" tone="check" fifo tasks={snap.queues.check} highlight={snap.phase === 'check'} accent="border-violet-400/50" />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Lane
                title="nextTick queue"
                hint="highest priority"
                tone="nextTick"
                fifo
                tasks={snap.nextTick}
                highlight={snap.tone === 'drain' && snap.nextTick.length > 0}
                accent="border-rose-400/50"
              />
              <Lane
                title="Microtask queue"
                hint="Promises · queueMicrotask"
                tone="micro"
                fifo
                tasks={snap.microtasks}
                highlight={snap.tone === 'drain' && snap.microtasks.length > 0}
                accent="border-emerald-400/50"
              />
            </div>

            <Legend />
          </div>
        </LayoutGroup>
      </div>
    </div>
  )
}

function Legend() {
  const items: [string, string][] = [
    ['bg-slate-200', 'Call stack frame'],
    ['bg-amber-400', 'Timer (setTimeout)'],
    ['bg-sky-400', 'I/O (poll)'],
    ['bg-violet-400', 'setImmediate (check)'],
    ['bg-rose-400', 'process.nextTick'],
    ['bg-emerald-400', 'Microtask (Promise)'],
  ]
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-xl border border-white/8 bg-white/[0.02] px-4 py-2.5">
      {items.map(([c, label]) => (
        <span key={label} className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <span className={`h-2 w-2 rounded-full ${c}`} />
          {label}
        </span>
      ))}
    </div>
  )
}
