import { useState, useEffect } from 'react'
import type { DreamFormData, DreamTag } from '@/types/dream'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { LuciditySlider } from './LuciditySlider'
import { TagSelector } from './TagSelector'

// ─── constants ────────────────────────────────────────────────────────────────

const DRAFT_KEY = 'lucid-dream-journal-draft'
const MAX_NARRATIVE = 3000
const today = () => new Date().toISOString().slice(0, 10)

const EMPTY_FORM: DreamFormData = {
  title: '',
  date: today(),
  narrative: '',
  lucidityLevel: 5,
  tags: ['Normal'],
}

// ─── props ────────────────────────────────────────────────────────────────────

interface DreamFormProps {
  onSubmit: (data: DreamFormData) => void
  // Edit mode — when both are provided the form acts as an inline editor
  onUpdate?: (data: DreamFormData) => void
  onCancelEdit?: () => void
  initialData?: DreamFormData
}

// ─── component ────────────────────────────────────────────────────────────────

export function DreamForm({ onSubmit, onUpdate, onCancelEdit, initialData }: DreamFormProps) {
  const isEditMode = Boolean(onUpdate && initialData)

  const [form, setForm] = useState<DreamFormData>(() => {
    if (initialData) return initialData
    // Restore draft in create mode
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (raw) {
        const draft = JSON.parse(raw) as DreamFormData
        if (draft.title?.trim() || draft.narrative?.trim()) return draft
      }
    } catch { /* ignore */ }
    return EMPTY_FORM
  })

  const [errors, setErrors] = useState<Partial<Record<keyof DreamFormData, string>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [isOpen, setIsOpen] = useState(true)
  const [draftRestored, setDraftRestored] = useState(() => {
    if (isEditMode) return false
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (!raw) return false
      const draft = JSON.parse(raw) as DreamFormData
      return Boolean(draft.title?.trim() || draft.narrative?.trim())
    } catch { return false }
  })

  // Autosave draft in create mode (debounced)
  useEffect(() => {
    if (isEditMode) return
    const id = setTimeout(() => {
      if (form.title.trim() || form.narrative.trim()) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(form))
      } else {
        localStorage.removeItem(DRAFT_KEY)
      }
    }, 600)
    return () => clearTimeout(id)
  }, [form, isEditMode])

  const set = <K extends keyof DreamFormData>(key: K, value: DreamFormData[K]) => {
    setForm(prev => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }))
  }

  const validate = (): boolean => {
    const next: typeof errors = {}
    if (!form.title.trim()) next.title = 'Give your dream a title.'
    if (!form.narrative.trim()) next.narrative = 'Describe what happened in the dream.'
    if (form.narrative.length > MAX_NARRATIVE)
      next.narrative = `Narrative exceeds ${MAX_NARRATIVE} characters.`
    if (!form.date) next.date = 'Select the date of this dream.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const clean = { ...form, title: form.title.trim(), narrative: form.narrative.trim() }

    if (isEditMode) {
      onUpdate!(clean)
      return
    }

    // Create mode
    onSubmit(clean)
    localStorage.removeItem(DRAFT_KEY)
    setSubmitted(true)
    setDraftRestored(false)
    setTimeout(() => {
      setForm({ ...EMPTY_FORM, date: today() })
      setSubmitted(false)
      setIsOpen(false)
      setTimeout(() => setIsOpen(true), 50)
    }, 1000)
  }

  const handleClear = () => {
    if (isEditMode) {
      onCancelEdit?.()
    } else {
      setForm({ ...EMPTY_FORM, date: today() })
      setDraftRestored(false)
      localStorage.removeItem(DRAFT_KEY)
    }
  }

  const isHighLucidity = form.lucidityLevel >= 8 || form.tags.includes('Lucid')

  // ── Edit mode renders compact (no section header / collapse toggle) ──────
  if (isEditMode) {
    return (
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 p-5">
        <p className="text-[10px] font-mono tracking-widest uppercase text-neon-indigo/70 flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-neon-indigo animate-pulse" />
          Editing Entry
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-300" htmlFor="edit-title">Title</label>
            <input
              id="edit-title"
              type="text"
              className={`glass-input ${errors.title ? 'border-neon-crimson/60' : ''}`}
              value={form.title}
              onChange={e => set('title', e.target.value)}
              maxLength={120}
            />
            {errors.title && <p className="text-xs text-neon-crimson font-mono">{errors.title}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-300" htmlFor="edit-date">Date</label>
            <input
              id="edit-date"
              type="date"
              className={`glass-input font-mono ${errors.date ? 'border-neon-crimson/60' : ''}`}
              value={form.date}
              max={today()}
              onChange={e => set('date', e.target.value)}
              style={{ colorScheme: 'dark' }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-300" htmlFor="edit-narrative">Narrative</label>
            <span className={`text-xs font-mono ${form.narrative.length > MAX_NARRATIVE * 0.9 ? 'text-neon-crimson' : 'text-slate-600'}`}>
              {form.narrative.length}/{MAX_NARRATIVE}
            </span>
          </div>
          <textarea
            id="edit-narrative"
            rows={5}
            className={`glass-input resize-none leading-relaxed ${errors.narrative ? 'border-neon-crimson/60' : ''}`}
            value={form.narrative}
            onChange={e => set('narrative', e.target.value)}
            maxLength={MAX_NARRATIVE + 50}
          />
          {errors.narrative && <p className="text-xs text-neon-crimson font-mono">{errors.narrative}</p>}
        </div>

        <div className="border-t border-glass-edge" />
        <LuciditySlider value={form.lucidityLevel} onChange={v => set('lucidityLevel', v)} />
        <div className="border-t border-glass-edge" />
        <TagSelector selected={form.tags as DreamTag[]} onChange={tags => set('tags', tags)} />

        <div className="flex items-center justify-between pt-1">
          <button type="button" className="btn-ghost text-sm" onClick={handleClear}>
            Cancel
          </button>
          <button type="submit" className="btn-primary text-sm flex items-center gap-2">
            <span>◈</span> Save Changes
          </button>
        </div>
      </form>
    )
  }

  // ── Create mode ──────────────────────────────────────────────────────────
  return (
    <section className="mb-8">
      <button
        type="button"
        onClick={() => setIsOpen(o => !o)}
        className="w-full flex items-center justify-between mb-4 group"
      >
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${isHighLucidity ? 'bg-neon-gold animate-pulse' : 'bg-neon-indigo animate-pulse'}`} />
          <h2 className="text-base font-semibold tracking-wide text-slate-200 group-hover:text-white transition-colors">
            Log a Dream
          </h2>
          {draftRestored && (
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-neon-indigo/10 border border-neon-indigo/30 text-neon-indigo/80">
              draft restored
            </span>
          )}
        </div>
        <span className="font-mono text-xs text-slate-500 group-hover:text-slate-300 transition-all duration-300">
          {isOpen ? '▲ collapse' : '▼ expand'}
        </span>
      </button>

      {isOpen && (
        <GlassPanel
          className={`p-6 transition-all duration-500 animate-slide-up ${
            isHighLucidity ? 'border-neon-indigo/30' : 'border-glass-edge'
          }`}
        >
          {submitted && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-neon-indigo/10 border border-neon-indigo/40 text-neon-indigo text-sm font-mono flex items-center gap-2 animate-fade-in">
              <span>◉</span> Dream logged to the subconscious feed.
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-300" htmlFor="dream-title">Dream Title</label>
                <input
                  id="dream-title"
                  type="text"
                  className={`glass-input ${errors.title ? 'border-neon-crimson/60 focus:ring-neon-crimson/40' : ''}`}
                  placeholder="e.g. The Glass Corridor"
                  value={form.title}
                  onChange={e => set('title', e.target.value)}
                  maxLength={120}
                />
                {errors.title && <p className="text-xs text-neon-crimson font-mono">{errors.title}</p>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-300" htmlFor="dream-date">Dream Date</label>
                <input
                  id="dream-date"
                  type="date"
                  className={`glass-input font-mono ${errors.date ? 'border-neon-crimson/60' : ''}`}
                  value={form.date}
                  max={today()}
                  onChange={e => set('date', e.target.value)}
                  style={{ colorScheme: 'dark' }}
                />
                {errors.date && <p className="text-xs text-neon-crimson font-mono">{errors.date}</p>}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-300" htmlFor="dream-narrative">Dream Narrative</label>
                <span className={`text-xs font-mono transition-colors ${form.narrative.length > MAX_NARRATIVE * 0.9 ? 'text-neon-crimson' : 'text-slate-600'}`}>
                  {form.narrative.length}/{MAX_NARRATIVE}
                </span>
              </div>
              <textarea
                id="dream-narrative"
                rows={6}
                className={`glass-input resize-none leading-relaxed ${errors.narrative ? 'border-neon-crimson/60 focus:ring-neon-crimson/40' : ''}`}
                placeholder="Describe everything you remember — people, places, sensations, emotions. Use present tense for stronger recall..."
                value={form.narrative}
                onChange={e => set('narrative', e.target.value)}
                maxLength={MAX_NARRATIVE + 50}
              />
              {errors.narrative && <p className="text-xs text-neon-crimson font-mono">{errors.narrative}</p>}
            </div>

            <div className="border-t border-glass-edge" />
            <LuciditySlider value={form.lucidityLevel} onChange={v => set('lucidityLevel', v)} />
            <div className="border-t border-glass-edge" />
            <TagSelector selected={form.tags as DreamTag[]} onChange={tags => set('tags', tags)} />

            <div className="flex items-center justify-between pt-1">
              <button type="button" className="btn-ghost text-sm" onClick={handleClear}>
                Clear
              </button>
              <button
                type="submit"
                disabled={submitted}
                className={`btn-primary text-sm flex items-center gap-2 ${submitted ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {submitted ? (
                  <>
                    <span className="inline-block w-3 h-3 rounded-full border-2 border-neon-indigo border-t-transparent animate-spin" />
                    Saving...
                  </>
                ) : (
                  <><span>◈</span> Record Dream</>
                )}
              </button>
            </div>
          </form>
        </GlassPanel>
      )}
    </section>
  )
}
