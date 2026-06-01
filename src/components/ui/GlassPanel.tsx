import type { ReactNode } from 'react'

interface GlassPanelProps {
  children: ReactNode
  className?: string
  as?: keyof JSX.IntrinsicElements
}

export function GlassPanel({ children, className = '', as: Tag = 'div' }: GlassPanelProps) {
  return (
    <Tag
      className={`
        bg-panel/60 backdrop-blur-xl
        border border-glass-edge
        shadow-glass rounded-2xl
        ${className}
      `}
    >
      {children}
    </Tag>
  )
}
