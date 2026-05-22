import type { ReactNode } from 'react'

const SPEEDS = [
  { label: '0.5×', value: 1700 },
  { label: '1×', value: 1000 },
  { label: '2×', value: 520 },
  { label: '4×', value: 260 },
]

function Btn({ children, onClick, disabled, primary }: { children: ReactNode; onClick: () => void; disabled?: boolean; primary?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-35 ${
        primary
          ? 'bg-emerald-500 text-emerald-950 hover:bg-emerald-400'
          : 'bg-white/5 text-slate-200 ring-1 ring-white/10 hover:bg-white/10'
      }`}
    >
      {children}
    </button>
  )
}

export interface ControlsProps {
  step: number
  total: number
  playing: boolean
  speed: number
  onPlayPause: () => void
  onStep: () => void
  onBack: () => void
  onReset: () => void
  onSeek: (value: number) => void
  onSpeed: (value: number) => void
}

export default function Controls({ step, total, playing, speed, onPlayPause, onStep, onBack, onReset, onSeek, onSpeed }: ControlsProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <Btn onClick={onReset} disabled={step === 0}>⟲ Reset</Btn>
        <Btn onClick={onBack} disabled={step === 0}>‹ Back</Btn>
        <Btn primary onClick={onPlayPause}>{playing ? '❚❚ Pause' : step >= total - 1 ? '↻ Replay' : '▶ Play'}</Btn>
        <Btn onClick={onStep} disabled={step >= total - 1}>Step ›</Btn>

        <div className="ml-auto flex items-center gap-1 rounded-lg bg-white/5 p-0.5 ring-1 ring-white/10">
          {SPEEDS.map((s) => (
            <button
              key={s.value}
              onClick={() => onSpeed(s.value)}
              className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                speed === s.value ? 'bg-emerald-500 text-emerald-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="range"
          min={0}
          max={total - 1}
          value={step}
          onChange={(e) => onSeek(Number(e.target.value))}
          className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/10 accent-emerald-400"
        />
        <span className="shrink-0 font-mono text-xs tabular-nums text-slate-400">
          {String(step + 1).padStart(2, '0')} / {total}
        </span>
      </div>
    </div>
  )
}
