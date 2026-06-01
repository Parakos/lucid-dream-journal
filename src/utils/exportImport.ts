import type { DreamEntry, DreamStore } from '@/types/dream'

export function exportDreams(entries: DreamEntry[]): void {
  const store: DreamStore = { version: 1, entries }
  const json = JSON.stringify(store, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `lucid-dreams-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function isValidEntry(e: unknown): e is DreamEntry {
  if (typeof e !== 'object' || e === null) return false
  const entry = e as Record<string, unknown>
  return (
    typeof entry.id === 'string' &&
    typeof entry.title === 'string' &&
    typeof entry.date === 'string' &&
    typeof entry.narrative === 'string' &&
    typeof entry.lucidityLevel === 'number' &&
    Array.isArray(entry.tags) &&
    Array.isArray(entry.detectedSigns) &&
    typeof entry.createdAt === 'string' &&
    typeof entry.updatedAt === 'string'
  )
}

export interface ImportResult {
  entries: DreamEntry[]
  totalCount: number
  newCount: number
  error?: string
}

export function parseImportFile(json: string, existing: DreamEntry[]): ImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    return { entries: [], totalCount: 0, newCount: 0, error: 'Invalid JSON file.' }
  }

  let importedEntries: DreamEntry[] = []

  // Accept both a bare array and a { version, entries } store object
  if (Array.isArray(parsed)) {
    importedEntries = parsed
  } else if (
    typeof parsed === 'object' &&
    parsed !== null &&
    Array.isArray((parsed as Record<string, unknown>).entries)
  ) {
    importedEntries = (parsed as DreamStore).entries
  } else {
    return { entries: [], totalCount: 0, newCount: 0, error: 'Unrecognised file format.' }
  }

  if (!importedEntries.every(isValidEntry)) {
    return { entries: [], totalCount: 0, newCount: 0, error: 'File contains invalid dream entries.' }
  }

  const existingIds = new Set(existing.map(e => e.id))
  const newEntries = importedEntries.filter(e => !existingIds.has(e.id))

  return {
    entries: importedEntries,
    totalCount: importedEntries.length,
    newCount: newEntries.length,
  }
}
