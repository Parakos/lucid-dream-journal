interface LuciditySliderProps {
  value: number
  onChange: (value: number) => void
}

const LEVEL_META: Record<number, { label: string; color: string; trackColor: string; thumbGlow: string }> = {
  1:  { label: 'Dreamless Haze',     color: 'text-slate-400',     trackColor: 'from-slate-600 to-slate-500',          thumbGlow: 'rgba(148,163,184,0.6)' },
  2:  { label: 'Faint Impression',   color: 'text-slate-400',     trackColor: 'from-slate-600 to-slate-400',          thumbGlow: 'rgba(148,163,184,0.6)' },
  3:  { label: 'Dim Recall',         color: 'text-slate-300',     trackColor: 'from-slate-500 to-indigo-700',         thumbGlow: 'rgba(148,163,184,0.7)' },
  4:  { label: 'Emerging Awareness', color: 'text-indigo-400',    trackColor: 'from-indigo-700 to-indigo-500',        thumbGlow: 'rgba(99,102,241,0.6)'  },
  5:  { label: 'Semi-Conscious',     color: 'text-indigo-300',    trackColor: 'from-indigo-600 to-violet-500',        thumbGlow: 'rgba(99,102,241,0.7)'  },
  6:  { label: 'Dream Aware',        color: 'text-violet-300',    trackColor: 'from-violet-600 to-purple-500',        thumbGlow: 'rgba(139,92,246,0.7)'  },
  7:  { label: 'Threshold State',    color: 'text-purple-300',    trackColor: 'from-purple-500 to-fuchsia-400',       thumbGlow: 'rgba(168,85,247,0.75)' },
  8:  { label: 'Lucid Control',      color: 'text-neon-indigo',   trackColor: 'from-neon-indigo to-neon-purple',      thumbGlow: 'rgba(99,102,241,0.9)'  },
  9:  { label: 'Full Lucidity',      color: 'text-neon-purple',   trackColor: 'from-neon-purple to-neon-gold',        thumbGlow: 'rgba(168,85,247,0.9)'  },
  10: { label: 'Complete Mastery',   color: 'text-neon-gold',     trackColor: 'from-neon-gold to-amber-300',          thumbGlow: 'rgba(245,158,11,1)'    },
}

export function LuciditySlider({ value, onChange }: LuciditySliderProps) {
  const meta = LEVEL_META[value]
  const fillPct = ((value - 1) / 9) * 100

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-300">
          Lucidity Level
        </label>
        <div className="flex items-center gap-2">
          <span
            className={`font-mono text-2xl font-bold leading-none transition-colors duration-300 ${meta.color}`}
            style={{ textShadow: `0 0 12px ${meta.thumbGlow}` }}
          >
            {value}
          </span>
          <span className="text-slate-500 font-mono text-xs">/10</span>
        </div>
      </div>

      {/* Track with gradient fill */}
      <div className="relative h-6 flex items-center">
        {/* Background track */}
        <div className="absolute left-0 right-0 h-1 rounded-full bg-slate-700/60" />
        {/* Filled portion */}
        <div
          className={`absolute left-0 h-1 rounded-full bg-gradient-to-r ${meta.trackColor} transition-all duration-200`}
          style={{ width: `${fillPct}%` }}
        />
        <input
          type="range"
          min={1}
          max={10}
          step={1}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="absolute left-0 right-0 w-full opacity-0 h-6 cursor-pointer"
          style={{ zIndex: 10 }}
        />
        {/* Custom thumb */}
        <div
          className="absolute w-5 h-5 rounded-full border-2 border-void transition-all duration-200 pointer-events-none"
          style={{
            left: `calc(${fillPct}% - ${fillPct * 0.08}px)`,
            background: `radial-gradient(circle, white 30%, ${meta.thumbGlow})`,
            boxShadow: `0 0 14px ${meta.thumbGlow}, 0 0 4px ${meta.thumbGlow}`,
            transform: 'translateX(-50%)',
          }}
        />
      </div>

      {/* Level label + tick marks */}
      <div className="flex items-center justify-between">
        <span className={`text-xs font-mono transition-colors duration-300 ${meta.color}`}>
          {meta.label}
        </span>
        <div className="flex gap-1">
          {Array.from({ length: 10 }, (_, i) => (
            <button
              key={i + 1}
              type="button"
              onClick={() => onChange(i + 1)}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-150 ${
                i + 1 <= value
                  ? 'opacity-100'
                  : 'bg-slate-700 opacity-60'
              }`}
              style={
                i + 1 <= value
                  ? { background: meta.thumbGlow, boxShadow: `0 0 4px ${meta.thumbGlow}` }
                  : {}
              }
            />
          ))}
        </div>
      </div>
    </div>
  )
}
