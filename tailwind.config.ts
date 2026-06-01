import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void:    '#07070f',
        surface: '#0d0d1a',
        panel:   '#11111f',
        'neon-indigo': '#6366f1',
        'neon-purple': '#a855f7',
        'neon-crimson': '#ef4444',
        'neon-gold':    '#f59e0b',
        'neon-cyan':    '#06b6d4',
        'glass-edge':   'rgba(255,255,255,0.07)',
      },
      boxShadow: {
        'glow-indigo': '0 0 18px rgba(99,102,241,0.6), 0 0 60px rgba(99,102,241,0.2)',
        'glow-purple': '0 0 18px rgba(168,85,247,0.6), 0 0 60px rgba(168,85,247,0.2)',
        'glow-crimson': '0 0 18px rgba(239,68,68,0.6),  0 0 60px rgba(239,68,68,0.2)',
        'glow-gold':   '0 0 18px rgba(245,158,11,0.6), 0 0 60px rgba(245,158,11,0.2)',
        'glow-cyan':   '0 0 18px rgba(6,182,212,0.6),  0 0 60px rgba(6,182,212,0.2)',
        'glass':       '0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
        'glass-lg':    '0 16px 48px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      animation: {
        'breathe-indigo': 'breathe-indigo 3.5s ease-in-out infinite',
        'breathe-gold':   'breathe-gold 3.5s ease-in-out infinite',
        'breathe-purple':  'breathe-purple 3.5s ease-in-out infinite',
        'breathe-crimson': 'breathe-crimson 3.5s ease-in-out infinite',
        'breathe-cyan':    'breathe-cyan 3.5s ease-in-out infinite',
        'drift':          'drift 8s ease-in-out infinite',
        'flicker':        'flicker 5s linear infinite',
        'pulse-slow':     'pulse 4s cubic-bezier(0.4,0,0.6,1) infinite',
        'spin-slow':      'spin 20s linear infinite',
        'fade-in':        'fadeIn 0.4s ease-out',
        'slide-up':       'slideUp 0.4s ease-out',
        'scanline':       'scanline 8s linear infinite',
      },
      keyframes: {
        'breathe-indigo': {
          '0%,100%': { boxShadow: '0 0 10px rgba(99,102,241,0.35), 0 0 30px rgba(99,102,241,0.1), inset 0 0 0 1px rgba(99,102,241,0.2)' },
          '50%':     { boxShadow: '0 0 28px rgba(99,102,241,0.85), 0 0 80px rgba(99,102,241,0.35), inset 0 0 0 1px rgba(99,102,241,0.6)' },
        },
        'breathe-gold': {
          '0%,100%': { boxShadow: '0 0 10px rgba(245,158,11,0.35), 0 0 30px rgba(245,158,11,0.1), inset 0 0 0 1px rgba(245,158,11,0.2)' },
          '50%':     { boxShadow: '0 0 28px rgba(245,158,11,0.85), 0 0 80px rgba(245,158,11,0.35), inset 0 0 0 1px rgba(245,158,11,0.6)' },
        },
        'breathe-purple': {
          '0%,100%': { boxShadow: '0 0 10px rgba(168,85,247,0.35), 0 0 30px rgba(168,85,247,0.1), inset 0 0 0 1px rgba(168,85,247,0.2)' },
          '50%':     { boxShadow: '0 0 28px rgba(168,85,247,0.85), 0 0 80px rgba(168,85,247,0.35), inset 0 0 0 1px rgba(168,85,247,0.6)' },
        },
        'breathe-crimson': {
          '0%,100%': { boxShadow: '0 0 10px rgba(239,68,68,0.35), 0 0 30px rgba(239,68,68,0.1), inset 0 0 0 1px rgba(239,68,68,0.2)' },
          '50%':     { boxShadow: '0 0 28px rgba(239,68,68,0.85), 0 0 80px rgba(239,68,68,0.35), inset 0 0 0 1px rgba(239,68,68,0.6)' },
        },
        'breathe-cyan': {
          '0%,100%': { boxShadow: '0 0 10px rgba(6,182,212,0.35), 0 0 30px rgba(6,182,212,0.1), inset 0 0 0 1px rgba(6,182,212,0.2)' },
          '50%':     { boxShadow: '0 0 28px rgba(6,182,212,0.85), 0 0 80px rgba(6,182,212,0.35), inset 0 0 0 1px rgba(6,182,212,0.6)' },
        },
        drift: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%':     { transform: 'translateY(-8px)' },
        },
        flicker: {
          '0%,93%,100%': { opacity: '1' },
          '94%': { opacity: '0.75' },
          '95%': { opacity: '1' },
          '97%': { opacity: '0.6' },
          '98%': { opacity: '1' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scanline: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'Consolas', 'monospace'],
      },
      backgroundImage: {
        'cosmic': 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.15) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(168,85,247,0.08) 0%, transparent 50%)',
        'grid-pattern': 'linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [],
} satisfies Config
