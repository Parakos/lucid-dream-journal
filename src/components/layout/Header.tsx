import { useRealityCheck } from '@/hooks/useRealityCheck'
import { GlassPanel } from '@/components/ui/GlassPanel'

export function Header() {
  const { prompt, visible, rotate } = useRealityCheck()

  return (
    <header className="w-full px-4 pt-6 pb-2 flex flex-col gap-4">
      {/* Wordmark */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 rounded-full bg-neon-indigo/20 animate-pulse-slow" />
            <div className="absolute inset-1 rounded-full bg-neon-indigo/40 animate-breathe-indigo" />
            <div className="absolute inset-2.5 rounded-full bg-neon-indigo" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white leading-none">
              Lucid Dream Journal
            </h1>
            <p className="text-xs font-mono text-neon-indigo/70 tracking-widest uppercase mt-0.5">
              Subconscious Interface v1.0
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 font-mono text-xs text-slate-500">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-neon-indigo animate-pulse" />
          <span>LOCAL&nbsp;ONLY&nbsp;·&nbsp;PRIVATE</span>
        </div>
      </div>

      {/* Reality Check Widget */}
      <GlassPanel className="w-full px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-mono tracking-widest uppercase text-neon-purple/70 mb-2 flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-neon-purple animate-pulse" />
              Reality Check Protocol
            </p>
            <p
              className={`text-sm text-slate-200 leading-relaxed transition-opacity duration-400 ${
                visible ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {prompt}
            </p>
          </div>

          <button
            onClick={rotate}
            title="New prompt"
            className="
              flex-shrink-0 mt-1 w-8 h-8 rounded-lg
              border border-neon-purple/30 bg-neon-purple/10
              text-neon-purple hover:bg-neon-purple/25 hover:border-neon-purple/60
              transition-all duration-200 flex items-center justify-center
              hover:shadow-glow-purple text-lg leading-none
            "
          >
            ↻
          </button>
        </div>
      </GlassPanel>
    </header>
  )
}
