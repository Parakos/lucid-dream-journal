import type { DreamTag } from '@/types/dream'

const TAG_STYLES: Record<DreamTag, string> = {
  Normal:    'border-slate-500/50 text-slate-300 bg-slate-500/10 hover:bg-slate-500/20',
  Vivid:     'border-neon-cyan/50  text-neon-cyan  bg-neon-cyan/10  hover:bg-neon-cyan/20',
  Lucid:     'border-neon-indigo/50 text-neon-indigo bg-neon-indigo/10 hover:bg-neon-indigo/20',
  Nightmare: 'border-neon-crimson/50 text-neon-crimson bg-neon-crimson/10 hover:bg-neon-crimson/20',
}

const TAG_ACTIVE_STYLES: Record<DreamTag, string> = {
  Normal:    'border-slate-400 text-slate-100 bg-slate-500/30 shadow-[0_0_12px_rgba(148,163,184,0.4)]',
  Vivid:     'border-neon-cyan text-neon-cyan bg-neon-cyan/20 shadow-glow-cyan',
  Lucid:     'border-neon-indigo text-neon-indigo bg-neon-indigo/20 shadow-glow-indigo',
  Nightmare: 'border-neon-crimson text-neon-crimson bg-neon-crimson/20 shadow-glow-crimson',
}

interface NeonBadgeProps {
  tag: DreamTag
  active?: boolean
  onClick?: () => void
  size?: 'sm' | 'md'
}

export function NeonBadge({ tag, active = false, onClick, size = 'md' }: NeonBadgeProps) {
  const base = 'border rounded-full font-mono font-medium transition-all duration-200 select-none'
  const sizing = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-sm'
  const style = active ? TAG_ACTIVE_STYLES[tag] : TAG_STYLES[tag]
  const cursor = onClick ? 'cursor-pointer' : 'cursor-default'

  return (
    <span
      className={`${base} ${sizing} ${style} ${cursor}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
    >
      {tag}
    </span>
  )
}
