import type { DreamStore } from '@/types/dream'

const STORAGE_KEY = 'lucid-dream-journal-v1'

const DEFAULT_STORE: DreamStore = { version: 1, entries: [] }

export function loadStore(): DreamStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STORE
    const parsed = JSON.parse(raw) as DreamStore
    if (parsed.version !== 1 || !Array.isArray(parsed.entries)) return DEFAULT_STORE
    return parsed
  } catch {
    return DEFAULT_STORE
  }
}

export function saveStore(store: DreamStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // Storage quota exceeded — fail silently; data remains in memory
  }
}
