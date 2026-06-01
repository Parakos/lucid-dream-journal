import type { ReactNode } from 'react'
import { Header } from './Header'

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-void font-sans text-slate-100 overflow-x-hidden">
      {/* Cosmic background layers */}
      <div className="fixed inset-0 bg-cosmic pointer-events-none" />
      <div
        className="fixed inset-0 bg-grid-pattern pointer-events-none opacity-100"
        style={{ backgroundSize: '40px 40px' }}
      />

      {/* Subtle scanline overlay */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-neon-indigo/10 to-transparent animate-scanline"
          style={{ top: 0 }}
        />
      </div>

      {/* Ambient orbs */}
      <div className="fixed top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-neon-indigo/5 blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-neon-purple/5 blur-[100px] pointer-events-none animate-pulse-slow" style={{ animationDelay: '2s' }} />

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 px-4 py-6">
          {children}
        </main>
        <footer className="px-4 py-4 border-t border-glass-edge text-center">
          <p className="text-xs font-mono text-slate-600">
            All entries stored locally · Your subconscious, encrypted by privacy
          </p>
        </footer>
      </div>
    </div>
  )
}
