import { useState, useEffect, useCallback } from 'react'
import type { DreamEntry, DreamFormData, DreamStore } from '@/types/dream'
import { parseDreamSigns } from '@/utils/dreamSignParser'
import { loadStore, saveStore } from '@/utils/storage'

export function useDreams() {
  const [entries, setEntries] = useState<DreamEntry[]>(() => loadStore().entries)

  useEffect(() => {
    const store: DreamStore = { version: 1, entries }
    saveStore(store)
  }, [entries])

  const addDream = useCallback((formData: DreamFormData) => {
    const now = new Date().toISOString()
    const entry: DreamEntry = {
      ...formData,
      id: crypto.randomUUID(),
      detectedSigns: parseDreamSigns(formData.narrative),
      createdAt: now,
      updatedAt: now,
    }
    setEntries(prev => [entry, ...prev])
    return entry.id
  }, [])

  const deleteDream = useCallback((id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id))
  }, [])

  const updateDream = useCallback((id: string, formData: DreamFormData) => {
    setEntries(prev =>
      prev.map(e =>
        e.id === id
          ? {
              ...e,
              ...formData,
              detectedSigns: parseDreamSigns(formData.narrative),
              updatedAt: new Date().toISOString(),
            }
          : e
      )
    )
  }, [])

  const mergeImport = useCallback((imported: DreamEntry[]) => {
    setEntries(prev => {
      const existingIds = new Set(prev.map(e => e.id))
      const newEntries = imported.filter(e => !existingIds.has(e.id))
      return [...prev, ...newEntries].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    })
  }, [])

  const replaceAll = useCallback((imported: DreamEntry[]) => {
    setEntries([...imported].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
  }, [])

  return { entries, addDream, deleteDream, updateDream, mergeImport, replaceAll }
}
