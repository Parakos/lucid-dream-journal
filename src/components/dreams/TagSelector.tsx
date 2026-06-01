import type { DreamTag } from '@/types/dream'
import { NeonBadge } from '@/components/ui/NeonBadge'

const ALL_TAGS: DreamTag[] = ['Normal', 'Vivid', 'Lucid', 'Nightmare']

const TAG_DESCRIPTIONS: Record<DreamTag, string> = {
  Normal:    'Standard dream with normal logic',
  Vivid:     'Unusually intense colors and sensory detail',
  Lucid:     'You became aware you were dreaming',
  Nightmare: 'Fear, distress, or threatening content',
}

interface TagSelectorProps {
  selected: DreamTag[]
  onChange: (tags: DreamTag[]) => void
}

export function TagSelector({ selected, onChange }: TagSelectorProps) {
  const toggle = (tag: DreamTag) => {
    if (selected.includes(tag)) {
      if (selected.length === 1) return // keep at least one
      onChange(selected.filter(t => t !== tag))
    } else {
      onChange([...selected, tag])
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-slate-300">
        Dream Type
        <span className="text-slate-600 font-normal ml-2 text-xs">(select all that apply)</span>
      </label>
      <div className="flex flex-wrap gap-2">
        {ALL_TAGS.map(tag => (
          <div key={tag} className="flex flex-col items-center gap-1">
            <NeonBadge
              tag={tag}
              active={selected.includes(tag)}
              onClick={() => toggle(tag)}
            />
          </div>
        ))}
      </div>
      {/* Hint for selected */}
      <p className="text-xs text-slate-600 font-mono min-h-[1rem]">
        {selected.map(t => TAG_DESCRIPTIONS[t]).join(' · ')}
      </p>
    </div>
  )
}
