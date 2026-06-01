import { useMemo } from 'react'
import type { DreamEntry, DreamTag } from '@/types/dream'
import { GlassPanel } from '@/components/ui/GlassPanel'

// ─── types ───────────────────────────────────────────────────────────────────

interface AnalyticsViewProps {
  entries: DreamEntry[]
}

// ─── chart helpers ────────────────────────────────────────────────────────────

const W = 560, H = 200
const PAD = { t: 24, r: 20, b: 44, l: 40 }
const PLOT_W = W - PAD.l - PAD.r
const PLOT_H = H - PAD.t - PAD.b

function yPos(level: number) {
  return PAD.t + PLOT_H - ((level - 1) / 9) * PLOT_H
}

function smoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return ''
  return pts.reduce((d, pt, i) => {
    if (i === 0) return `M ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
    const prev = pts[i - 1]
    const cpX = ((prev.x + pt.x) / 2).toFixed(1)
    return `${d} C ${cpX},${prev.y.toFixed(1)} ${cpX},${pt.y.toFixed(1)} ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
  }, '')
}

function areaPath(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return ''
  const bottom = (PAD.t + PLOT_H).toFixed(1)
  return `${smoothPath(pts)} L ${pts[pts.length - 1].x.toFixed(1)},${bottom} L ${pts[0].x.toFixed(1)},${bottom} Z`
}

function dotColor(level: number): string {
  if (level >= 9) return '#f59e0b'
  if (level >= 7) return '#6366f1'
  if (level >= 5) return '#a855f7'
  if (level >= 3) return '#94a3b8'
  return '#64748b'
}

function formatShortDate(dateStr: string): string {
  const [, month, day] = dateStr.split('-').map(Number)
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return `${months[month - 1]} ${day}`
}

// ─── streak computation ───────────────────────────────────────────────────────

function computeStreak(entries: DreamEntry[]): { current: number; best: number } {
  if (!entries.length) return { current: 0, best: 0 }

  const dates = [...new Set(entries.map(e => e.date))].sort()
  if (!dates.length) return { current: 0, best: 0 }

  // Best streak
  let best = 1, streak = 1
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1] + 'T12:00:00')
    const curr = new Date(dates[i] + 'T12:00:00')
    const diff = Math.round((curr.getTime() - prev.getTime()) / 86_400_000)
    if (diff === 1) { streak++; if (streak > best) best = streak }
    else streak = 1
  }

  // Current streak (walking backwards from the most recent logged date)
  const todayStr = new Date().toISOString().slice(0, 10)
  const ydStr = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10) })()
  const last = dates[dates.length - 1]

  let current = 0
  if (last === todayStr || last === ydStr) {
    current = 1
    let ref = new Date(last + 'T12:00:00')
    for (let i = dates.length - 2; i >= 0; i--) {
      ref.setDate(ref.getDate() - 1)
      if (dates[i] === ref.toISOString().slice(0, 10)) current++
      else break
    }
  }

  return { current, best: Math.max(best, current) }
}

// ─── sub-components ───────────────────────────────────────────────────────────

const TAG_COLORS: Record<DreamTag, string> = {
  Normal:    '#94a3b8',
  Vivid:     '#06b6d4',
  Lucid:     '#6366f1',
  Nightmare: '#ef4444',
}

function StatTile({ label, value, unit, accent }: {
  label: string; value: string | number; unit?: string; accent?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center py-4 px-3 gap-1">
      <p className="text-[10px] font-mono tracking-widest uppercase text-slate-600">{label}</p>
      <p className={`font-mono font-bold text-xl leading-none ${accent ?? 'text-slate-100'}`}>
        {value}
        {unit && <span className="text-slate-500 text-sm ml-1">{unit}</span>}
      </p>
    </div>
  )
}

function LucidityChart({ entries }: { entries: DreamEntry[] }) {
  const points = useMemo(() => {
    const byDate = new Map<string, number>()
    for (const e of entries) {
      byDate.set(e.date, Math.max(byDate.get(e.date) ?? 0, e.lucidityLevel))
    }
    const sorted = [...byDate.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-28)
    const n = sorted.length
    if (n === 0) return []
    return sorted.map(([date, level], i) => ({
      x: n === 1 ? PAD.l + PLOT_W / 2 : PAD.l + (i / (n - 1)) * PLOT_W,
      y: yPos(level),
      level,
      date,
    }))
  }, [entries])

  const gridLevels = [2, 4, 6, 8, 10]

  // Choose which x-axis labels to show to avoid crowding
  const labelStep = points.length <= 7 ? 1 : points.length <= 14 ? 2 : Math.ceil(points.length / 7)

  if (points.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-slate-600 font-mono text-sm">
        Log dreams to see your lucidity trend
      </div>
    )
  }

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto"
        style={{ minWidth: '280px' }}
      >
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#6366f1" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="#6366f1" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {gridLevels.map(lv => {
          const y = yPos(lv).toFixed(1)
          return (
            <g key={lv}>
              <line
                x1={PAD.l} y1={y} x2={W - PAD.r} y2={y}
                stroke="rgba(255,255,255,0.04)" strokeWidth="1"
              />
              <text
                x={PAD.l - 6} y={y} dominantBaseline="middle"
                textAnchor="end" fontSize="9" fill="#475569"
                fontFamily="JetBrains Mono, monospace"
              >
                {lv}
              </text>
            </g>
          )
        })}

        {/* Area fill */}
        {points.length >= 2 && (
          <path d={areaPath(points)} fill="url(#areaGrad)" />
        )}

        {/* Line */}
        {points.length >= 2 && (
          <path
            d={smoothPath(points)}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Dots */}
        {points.map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r="5" fill={dotColor(pt.level)} opacity="0.25" />
            <circle cx={pt.x} cy={pt.y} r="3" fill={dotColor(pt.level)} />
          </g>
        ))}

        {/* X-axis date labels */}
        {points
          .filter((_, i) => i % labelStep === 0 || i === points.length - 1)
          .map((pt, _, arr) => {
            const isLast = arr[arr.length - 1] === pt
            return (
              <text
                key={pt.date}
                x={pt.x}
                y={H - 6}
                textAnchor={isLast ? 'end' : 'middle'}
                fontSize="9"
                fill="#475569"
                fontFamily="JetBrains Mono, monospace"
              >
                {formatShortDate(pt.date)}
              </text>
            )
          })}
      </svg>
    </div>
  )
}

function TagDistribution({ entries }: { entries: DreamEntry[] }) {
  const ALL_TAGS: DreamTag[] = ['Lucid', 'Vivid', 'Nightmare', 'Normal']
  const total = entries.length

  return (
    <div className="flex flex-col gap-3">
      {ALL_TAGS.map(tag => {
        const count = entries.filter(e => e.tags.includes(tag)).length
        const pct = total > 0 ? (count / total) * 100 : 0
        return (
          <div key={tag} className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono" style={{ color: TAG_COLORS[tag] }}>{tag}</span>
              <span className="text-xs font-mono text-slate-500">
                {count} <span className="text-slate-700">({pct.toFixed(0)}%)</span>
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  background: TAG_COLORS[tag],
                  boxShadow: `0 0 6px ${TAG_COLORS[tag]}80`,
                }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function TopDreamSigns({ entries }: { entries: DreamEntry[] }) {
  const signs = useMemo(() => {
    const freq: Record<string, number> = {}
    for (const e of entries) {
      for (const s of e.detectedSigns) {
        const key = s.word.toLowerCase()
        freq[key] = (freq[key] ?? 0) + 1
      }
    }
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
  }, [entries])

  if (!signs.length) {
    return <p className="text-xs font-mono text-slate-600">No dream signs detected yet.</p>
  }

  const max = signs[0][1]

  return (
    <div className="flex flex-col gap-2.5">
      {signs.map(([word, count], i) => (
        <div key={word} className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-slate-600 w-4 text-right">{i + 1}</span>
          <div className="flex-1 flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-neon-indigo/70 transition-all duration-500"
                style={{ width: `${(count / max) * 100}%` }}
              />
            </div>
            <span className="text-xs font-mono text-slate-300 w-24 truncate">{word}</span>
            <span className="text-xs font-mono text-slate-600 w-4 text-right">×{count}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── main component ───────────────────────────────────────────────────────────

export function AnalyticsView({ entries }: AnalyticsViewProps) {
  const stats = useMemo(() => {
    if (!entries.length) return null
    const avg = entries.reduce((s, e) => s + e.lucidityLevel, 0) / entries.length
    const lucidCount = entries.filter(e => e.lucidityLevel > 7 || e.tags.includes('Lucid')).length
    const nightmareCount = entries.filter(e => e.tags.includes('Nightmare')).length
    const streak = computeStreak(entries)
    return {
      total: entries.length,
      avg,
      lucidPct: Math.round((lucidCount / entries.length) * 100),
      nightmarePct: Math.round((nightmareCount / entries.length) * 100),
      streak,
    }
  }, [entries])

  if (!entries.length) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <div className="text-5xl text-neon-indigo/20">◉</div>
        <p className="text-slate-500 text-sm">No data yet. Log your first dream to unlock analytics.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">

      {/* ── Stats grid ──────────────────────────────────────────────────── */}
      <GlassPanel className="grid grid-cols-3 sm:grid-cols-6 divide-x divide-glass-edge">
        <StatTile label="Dreams"      value={stats!.total} />
        <StatTile label="Avg Lucidity" value={stats!.avg.toFixed(1)} unit="/10" accent="text-neon-indigo" />
        <StatTile label="Lucid Rate"  value={stats!.lucidPct} unit="%" accent="text-neon-gold" />
        <StatTile label="Nightmare %" value={stats!.nightmarePct} unit="%" accent="text-neon-crimson" />
        <StatTile label="Streak"      value={stats!.streak.current} unit="d" accent="text-neon-cyan" />
        <StatTile label="Best Streak" value={stats!.streak.best} unit="d" accent="text-neon-purple" />
      </GlassPanel>

      {/* ── Lucidity trend ──────────────────────────────────────────────── */}
      <GlassPanel className="p-5">
        <p className="text-[10px] font-mono tracking-widest uppercase text-slate-600 mb-4 flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-neon-indigo" />
          Lucidity Trend · Last 28 Sessions
        </p>
        <LucidityChart entries={entries} />
      </GlassPanel>

      {/* ── Two-column breakdown ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <GlassPanel className="p-5">
          <p className="text-[10px] font-mono tracking-widest uppercase text-slate-600 mb-4 flex items-center gap-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-neon-purple" />
            Dream Type Distribution
          </p>
          <TagDistribution entries={entries} />
        </GlassPanel>

        <GlassPanel className="p-5">
          <p className="text-[10px] font-mono tracking-widest uppercase text-slate-600 mb-4 flex items-center gap-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-neon-cyan" />
            Top Dream Signs
          </p>
          <TopDreamSigns entries={entries} />
        </GlassPanel>
      </div>
    </div>
  )
}
