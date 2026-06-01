import { useState, useMemo } from 'react'
import type { DreamEntry, DreamFormData, DreamTag } from '@/types/dream'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { NeonBadge } from '@/components/ui/NeonBadge'
import { DreamCard } from './DreamCard'

// ─── stats bar ───────────────────────────────────────────────────────────────

function computeStats(entries: DreamEntry[]) {
  if (!entries.length) return null

  const avgLucidity = entries.reduce((s, e) => s + e.lucidityLevel, 0) / entries.length
  const lucidCount = entries.filter(
    e => e.lucidityLevel > 7 || e.tags.includes('Lucid')
  ).length
  const lucidPct = Math.round((lucidCount / entries.length) * 100)

  const signFreq: Record<string, number> = {}
  for (const entry of entries) {
    for (const s of entry.detectedSigns) {
      const key = s.word.toLowerCase()
      signFreq[key] = (signFreq[key] || 0) + 1
    }
  }
  const topSign = Object.entries(signFreq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null

  return { avgLucidity, lucidPct, topSign, total: entries.length }
}

interface StatsBarProps {
  entries: DreamEntry[]
}

function StatsBar({ entries }: StatsBarProps) {
  const stats = computeStats(entries)
  if (!stats) return null

  return (
    <GlassPanel className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-glass-edge mb-5">
      {[
        { label: 'Total Dreams',    value: stats.total,                   unit: '' },
        { label: 'Avg Lucidity',    value: stats.avgLucidity.toFixed(1),  unit: '/ 10' },
        { label: 'Lucid Rate',      value: `${stats.lucidPct}`,           unit: '%' },
        { label: 'Top Dream Sign',  value: stats.topSign ?? '—',          unit: '' },
      ].map(({ label, value, unit }) => (
        <div key={label} className="flex flex-col items-center justify-center py-3 px-4 gap-0.5">
          <p className="text-[10px] font-mono tracking-widest uppercase text-slate-600">{label}</p>
          <p className="font-mono font-semibold text-base text-slate-100">
            {value}
            {unit && <span className="text-slate-500 text-xs ml-1">{unit}</span>}
          </p>
        </div>
      ))}
    </GlassPanel>
  )
}

// ─── empty state ─────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-5 text-center">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full border border-neon-indigo/20 animate-breathe-indigo" />
        <div className="absolute inset-3 rounded-full border border-neon-indigo/10 animate-breathe-indigo" style={{ animationDelay: '1s' }} />
        <div className="absolute inset-0 flex items-center justify-center text-4xl text-neon-indigo/30">
          ◎
        </div>
      </div>
      <div>
        <p className="text-slate-400 text-sm font-medium">The subconscious feed is empty.</p>
        <p className="text-slate-600 text-xs font-mono mt-1">
          Log your first dream above to begin mapping your inner world.
        </p>
      </div>
    </div>
  )
}

// ─── filter / sort controls ──────────────────────────────────────────────────

type SortMode = 'newest' | 'oldest' | 'lucidity'
const ALL_TAGS: DreamTag[] = ['Normal', 'Vivid', 'Lucid', 'Nightmare']

// ─── main component ──────────────────────────────────────────────────────────

interface DreamFeedProps {
  entries: DreamEntry[]
  onDelete: (id: string) => void
  onUpdate: (id: string, data: DreamFormData) => void
}

export function DreamFeed({ entries, onDelete, onUpdate }: DreamFeedProps) {
  const [search, setSearch]         = useState('')
  const [filterTag, setFilterTag]   = useState<DreamTag | null>(null)
  const [sort, setSort]             = useState<SortMode>('newest')

  const processed = useMemo(() => {
    let list = [...entries]

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(
        e =>
          e.title.toLowerCase().includes(q) ||
          e.narrative.toLowerCase().includes(q)
      )
    }

    if (filterTag) {
      list = list.filter(e => e.tags.includes(filterTag))
    }

    if (sort === 'newest')   list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    if (sort === 'oldest')   list.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    if (sort === 'lucidity') list.sort((a, b) => b.lucidityLevel - a.lucidityLevel)

    return list
  }, [entries, search, filterTag, sort])

  return (
    <section>
      {/* Section header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-2 h-2 rounded-full bg-neon-purple animate-pulse" />
        <h2 className="text-base font-semibold tracking-wide text-slate-200">
          Subconscious Feed
        </h2>
        {entries.length > 0 && (
          <span className="font-mono text-xs text-slate-600">
            {entries.length} entr{entries.length === 1 ? 'y' : 'ies'}
          </span>
        )}
      </div>

      {entries.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <StatsBar entries={entries} />

          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            {/* Search */}
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 text-sm pointer-events-none">
                ⌕
              </span>
              <input
                type="text"
                placeholder="Search dreams…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="glass-input w-full pl-8 py-2 text-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Sort */}
            <select
              value={sort}
              onChange={e => setSort(e.target.value as SortMode)}
              className="glass-input py-2 text-sm font-mono cursor-pointer"
              style={{ colorScheme: 'dark' }}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="lucidity">Highest lucidity</option>
            </select>
          </div>

          {/* Tag filter chips */}
          <div className="flex flex-wrap gap-2 mb-5">
            <button
              type="button"
              onClick={() => setFilterTag(null)}
              className={`text-xs font-mono px-3 py-1 rounded-full border transition-all duration-150 ${
                filterTag === null
                  ? 'border-slate-400 text-slate-100 bg-slate-500/25'
                  : 'border-glass-edge text-slate-500 hover:text-slate-300 hover:border-slate-600'
              }`}
            >
              All
            </button>
            {ALL_TAGS.map(tag => (
              <NeonBadge
                key={tag}
                tag={tag}
                active={filterTag === tag}
                size="sm"
                onClick={() => setFilterTag(prev => (prev === tag ? null : tag))}
              />
            ))}
          </div>

          {/* Results */}
          {processed.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-slate-500 text-sm">No dreams match your filter.</p>
              <button
                type="button"
                onClick={() => { setSearch(''); setFilterTag(null) }}
                className="mt-2 text-xs font-mono text-neon-indigo/70 hover:text-neon-indigo underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {processed.map(entry => (
                <DreamCard key={entry.id} entry={entry} onDelete={onDelete} onUpdate={onUpdate} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
