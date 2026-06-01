import { useState } from 'react'
import type { DreamEntry, DreamFormData, DreamTag } from '@/types/dream'
import { highlightSigns } from '@/utils/dreamSignParser'
import { NeonBadge } from '@/components/ui/NeonBadge'
import { DreamForm } from './DreamForm'

// ─── helpers ──────────────────────────────────────────────────────────────────

const TRUNCATE_AT = 300

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number)
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return `${months[month - 1]} ${day}, ${year}`
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    + ' · '
    + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

function groupSigns(entry: DreamEntry): { word: string; count: number }[] {
  const map: Record<string, number> = {}
  for (const s of entry.detectedSigns) {
    const key = s.word.toLowerCase()
    map[key] = (map[key] || 0) + 1
  }
  return Object.entries(map)
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
}

interface CardTheme {
  animClass: string
  accentText: string
  accentBorder: string
  lucidityRingStyle: React.CSSProperties
}

function resolveTheme(entry: DreamEntry): CardTheme {
  const isHighLucid = entry.lucidityLevel > 7 || entry.tags.includes('Lucid')
  const isNightmare = entry.tags.includes('Nightmare')
  const isVivid = entry.tags.includes('Vivid')

  if (isHighLucid && entry.lucidityLevel >= 9) return {
    animClass: 'animate-breathe-gold',
    accentText: 'text-neon-gold',
    accentBorder: 'border-neon-gold/30',
    lucidityRingStyle: { color: '#f59e0b', textShadow: '0 0 14px rgba(245,158,11,0.9)' },
  }
  if (isHighLucid) return {
    animClass: 'animate-breathe-indigo',
    accentText: 'text-neon-indigo',
    accentBorder: 'border-neon-indigo/30',
    lucidityRingStyle: { color: '#6366f1', textShadow: '0 0 14px rgba(99,102,241,0.9)' },
  }
  if (isNightmare) return {
    animClass: 'animate-breathe-crimson',
    accentText: 'text-neon-crimson',
    accentBorder: 'border-neon-crimson/30',
    lucidityRingStyle: { color: '#ef4444', textShadow: '0 0 12px rgba(239,68,68,0.7)' },
  }
  if (isVivid) return {
    animClass: 'animate-breathe-cyan',
    accentText: 'text-neon-cyan',
    accentBorder: 'border-neon-cyan/30',
    lucidityRingStyle: { color: '#06b6d4', textShadow: '0 0 12px rgba(6,182,212,0.7)' },
  }
  return {
    animClass: '',
    accentText: 'text-slate-400',
    accentBorder: 'border-glass-edge',
    lucidityRingStyle: { color: '#94a3b8' },
  }
}

// ─── narrative renderer ───────────────────────────────────────────────────────

interface NarrativeProps {
  narrative: string
  entry: DreamEntry
  expanded: boolean
}

function NarrativeText({ narrative, entry, expanded }: NarrativeProps) {
  const text = expanded ? narrative : narrative.slice(0, TRUNCATE_AT)
  const visibleSigns = expanded
    ? entry.detectedSigns
    : entry.detectedSigns.filter(s => s.startIndex < TRUNCATE_AT)
  const segments = highlightSigns(text, visibleSigns)

  return (
    <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
      {segments.map((seg, i) =>
        seg.isSign ? (
          <mark
            key={i}
            className="bg-neon-indigo/20 text-neon-indigo/90 rounded px-0.5 not-italic font-medium"
            style={{ boxShadow: '0 0 6px rgba(99,102,241,0.3)' }}
          >
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
      {!expanded && narrative.length > TRUNCATE_AT && (
        <span className="text-slate-600">…</span>
      )}
    </p>
  )
}

// ─── main component ───────────────────────────────────────────────────────────

interface DreamCardProps {
  entry: DreamEntry
  onDelete: (id: string) => void
  onUpdate: (id: string, data: DreamFormData) => void
}

export function DreamCard({ entry, onDelete, onUpdate }: DreamCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [exiting, setExiting] = useState(false)

  const theme = resolveTheme(entry)
  const signs = groupSigns(entry)
  const needsTruncation = entry.narrative.length > TRUNCATE_AT

  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      setTimeout(() => setConfirmDelete(false), 3000)
      return
    }
    setExiting(true)
    setTimeout(() => onDelete(entry.id), 280)
  }

  const handleUpdate = (data: DreamFormData) => {
    onUpdate(entry.id, data)
    setIsEditing(false)
  }

  const entryAsFormData: DreamFormData = {
    title: entry.title,
    date: entry.date,
    narrative: entry.narrative,
    lucidityLevel: entry.lucidityLevel,
    tags: entry.tags,
  }

  return (
    <article
      className={`
        rounded-2xl border bg-panel/60 backdrop-blur-xl shadow-glass
        transition-all duration-300
        ${theme.animClass} ${theme.accentBorder}
        ${exiting ? 'opacity-0 scale-95 -translate-y-2' : 'opacity-100 scale-100'}
        animate-slide-up
      `}
    >
      {isEditing ? (
        /* ── Inline edit mode ──────────────────────────────────────────── */
        <DreamForm
          onSubmit={() => {}}
          onUpdate={handleUpdate}
          onCancelEdit={() => setIsEditing(false)}
          initialData={entryAsFormData}
        />
      ) : (
        /* ── View mode ─────────────────────────────────────────────────── */
        <>
          {/* Header */}
          <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold text-white truncate leading-snug">
                {entry.title}
              </h3>
              <p className="text-xs font-mono text-slate-500 mt-0.5">
                {formatDate(entry.date)}
                {entry.updatedAt !== entry.createdAt && (
                  <span className="ml-2 text-slate-700">· edited</span>
                )}
              </p>
            </div>
            <div
              className="flex-shrink-0 flex flex-col items-center justify-center w-12 h-12 rounded-xl border border-white/10 bg-white/5"
              title={`Lucidity level ${entry.lucidityLevel}/10`}
            >
              <span className="font-mono font-bold text-lg leading-none" style={theme.lucidityRingStyle}>
                {entry.lucidityLevel}
              </span>
              <span className="font-mono text-[9px] text-slate-600 tracking-wider uppercase mt-0.5">lucid</span>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 px-5 pb-3">
            {entry.tags.map(tag => (
              <NeonBadge key={tag} tag={tag as DreamTag} active size="sm" />
            ))}
          </div>

          <div className="border-t border-glass-edge mx-5" />

          {/* Narrative */}
          <div className="px-5 py-4">
            <NarrativeText narrative={entry.narrative} entry={entry} expanded={expanded} />
            {needsTruncation && (
              <button
                type="button"
                onClick={() => setExpanded(e => !e)}
                className={`mt-2 text-xs font-mono transition-colors duration-150 hover:underline ${theme.accentText}`}
              >
                {expanded ? '▲ collapse' : '▼ read full dream'}
              </button>
            )}
          </div>

          {/* Dream Signs */}
          {signs.length > 0 && (
            <>
              <div className="border-t border-glass-edge mx-5" />
              <div className="px-5 py-3">
                <p className="text-[10px] font-mono tracking-widest uppercase text-slate-600 mb-2">
                  Dream Signs Detected
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {signs.map(({ word, count }) => (
                    <span
                      key={word}
                      className="text-xs font-mono px-2 py-0.5 rounded-full border border-neon-indigo/25 bg-neon-indigo/10 text-neon-indigo/70"
                    >
                      {word}
                      {count > 1 && <span className="ml-1 text-neon-indigo/40">×{count}</span>}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Footer */}
          <div className="border-t border-glass-edge mx-5" />
          <div className="flex items-center justify-between px-5 py-3">
            <p className="text-[10px] font-mono text-slate-700">
              Logged {formatTimestamp(entry.createdAt)}
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => { setIsEditing(true); setConfirmDelete(false) }}
                className="text-xs font-mono px-3 py-1 rounded-lg border border-transparent text-slate-600 hover:text-neon-indigo/80 hover:border-neon-indigo/30 transition-all duration-200"
              >
                edit
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className={`text-xs font-mono transition-all duration-200 px-3 py-1 rounded-lg border ${
                  confirmDelete
                    ? 'text-neon-crimson border-neon-crimson/50 bg-neon-crimson/10 animate-pulse'
                    : 'text-slate-600 border-transparent hover:text-neon-crimson/70 hover:border-neon-crimson/30'
                }`}
              >
                {confirmDelete ? '⚠ confirm' : 'delete'}
              </button>
            </div>
          </div>
        </>
      )}
    </article>
  )
}
