import type { DreamSignMatch } from '@/types/dream'
import { DREAM_SIGNS } from '@/constants/dreamSigns'

export function parseDreamSigns(text: string): DreamSignMatch[] {
  if (!text.trim()) return []

  const matches: DreamSignMatch[] = []
  const seen = new Set<number>() // track start indices to avoid overlaps

  for (const sign of DREAM_SIGNS) {
    const escaped = sign.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`\\b${escaped}\\w*`, 'gi')
    let match: RegExpExecArray | null

    while ((match = regex.exec(text)) !== null) {
      const start = match.index
      const end = start + match[0].length
      if (!seen.has(start)) {
        seen.add(start)
        matches.push({ word: match[0], startIndex: start, endIndex: end })
      }
    }
  }

  return matches.sort((a, b) => a.startIndex - b.startIndex)
}

export function highlightSigns(
  text: string,
  signs: DreamSignMatch[]
): Array<{ text: string; isSign: boolean }> {
  if (!signs.length) return [{ text, isSign: false }]

  const segments: Array<{ text: string; isSign: boolean }> = []
  let cursor = 0

  for (const sign of signs) {
    if (sign.startIndex > cursor) {
      segments.push({ text: text.slice(cursor, sign.startIndex), isSign: false })
    }
    segments.push({ text: text.slice(sign.startIndex, sign.endIndex), isSign: true })
    cursor = sign.endIndex
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), isSign: false })
  }

  return segments
}
