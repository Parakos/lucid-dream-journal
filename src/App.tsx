import { useState, useRef } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { DreamForm } from '@/components/dreams/DreamForm'
import { DreamFeed } from '@/components/dreams/DreamFeed'
import { AnalyticsView } from '@/components/analytics/AnalyticsView'
import { useDreams } from '@/hooks/useDreams'
import { exportDreams, parseImportFile } from '@/utils/exportImport'
import type { ImportResult } from '@/utils/exportImport'

type Tab = 'journal' | 'analytics'

export default function App() {
  const { entries, addDream, deleteDream, updateDream, mergeImport, replaceAll } = useDreams()
  const [activeTab, setActiveTab] = useState<Tab>('journal')
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [importDone, setImportDone] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      const result = parseImportFile(ev.target?.result as string, entries)
      setImportResult(result)
      setImportDone(false)
    }
    reader.readAsText(file)
    // Reset input so re-selecting the same file fires onChange
    e.target.value = ''
  }

  const handleMerge = () => {
    if (!importResult) return
    mergeImport(importResult.entries)
    setImportDone(true)
    setTimeout(() => { setImportResult(null); setImportDone(false) }, 2500)
  }

  const handleReplace = () => {
    if (!importResult) return
    replaceAll(importResult.entries)
    setImportDone(true)
    setTimeout(() => { setImportResult(null); setImportDone(false) }, 2500)
  }

  return (
    <AppShell>
      {/* ── Tab bar + data controls ──────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-panel/60 backdrop-blur-sm rounded-xl border border-glass-edge">
          {([['journal', '◈ Dream Log'], ['analytics', '◉ Analytics']] as [Tab, string][]).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`
                px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
                ${activeTab === tab
                  ? 'bg-neon-indigo/20 text-neon-indigo border border-neon-indigo/40 shadow-glow-indigo'
                  : 'text-slate-500 hover:text-slate-300 border border-transparent'}
              `}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Export / Import */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportDreams(entries)}
            disabled={entries.length === 0}
            title="Export all dreams as JSON"
            className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1.5 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <span>↓</span> Export
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Import dreams from JSON backup"
            className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1.5"
          >
            <span>↑</span> Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>

      {/* ── Import confirmation banner ───────────────────────────────────── */}
      {importResult && (
        <div className="mb-6 animate-slide-up">
          {importResult.error ? (
            <div className="px-5 py-4 rounded-xl border border-neon-crimson/40 bg-neon-crimson/10 text-neon-crimson text-sm font-mono flex items-center justify-between gap-4">
              <span>⚠ {importResult.error}</span>
              <button type="button" onClick={() => setImportResult(null)} className="text-neon-crimson/60 hover:text-neon-crimson text-xs">✕</button>
            </div>
          ) : importDone ? (
            <div className="px-5 py-4 rounded-xl border border-neon-indigo/40 bg-neon-indigo/10 text-neon-indigo text-sm font-mono flex items-center gap-2 animate-fade-in">
              <span>◉</span> Import complete.
            </div>
          ) : (
            <div className="px-5 py-4 rounded-xl border border-neon-indigo/30 bg-panel/60 backdrop-blur-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-200">
                  Found <span className="text-neon-indigo font-semibold">{importResult.totalCount}</span> dreams
                  {importResult.newCount < importResult.totalCount && (
                    <> · <span className="text-neon-gold font-semibold">{importResult.newCount} new</span> not in your journal</>
                  )}
                </p>
                <p className="text-xs font-mono text-slate-600 mt-0.5">
                  Merge adds only new entries. Replace overwrites everything.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button type="button" className="btn-ghost text-xs px-3 py-1.5" onClick={() => setImportResult(null)}>Cancel</button>
                <button type="button" className="btn-ghost text-xs px-3 py-1.5 text-neon-gold border-neon-gold/30 hover:bg-neon-gold/10" onClick={handleMerge}>
                  Merge ({importResult.newCount} new)
                </button>
                <button type="button" className="btn-ghost text-xs px-3 py-1.5 text-neon-crimson border-neon-crimson/30 hover:bg-neon-crimson/10" onClick={handleReplace}>
                  Replace all
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Tab content ──────────────────────────────────────────────────── */}
      {activeTab === 'journal' && (
        <>
          <DreamForm onSubmit={addDream} />
          <DreamFeed entries={entries} onDelete={deleteDream} onUpdate={updateDream} />
        </>
      )}
      {activeTab === 'analytics' && (
        <AnalyticsView entries={entries} />
      )}
    </AppShell>
  )
}
