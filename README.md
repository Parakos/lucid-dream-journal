# Lucid Dream Journal

A privacy-first dream journaling app built with a Cyberpunk Surrealism aesthetic. All data stays on your device — no accounts, no servers, no network calls.

![React](https://img.shields.io/badge/React-18-61dafb?style=flat&logo=react) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat&logo=typescript) ![Vite](https://img.shields.io/badge/Vite-5-646cff?style=flat&logo=vite) ![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8?style=flat&logo=tailwindcss)

## Features

- **Dream logging** — title, date, narrative, lucidity level (1–10), and dream type tags (Normal, Vivid, Lucid, Nightmare)
- **Autosave draft** — your in-progress entry is saved as you type and restored if you close the tab
- **Dream sign detection** — common dream signs are automatically detected and highlighted in your narrative
- **Inline editing** — edit any entry directly in the feed without leaving the page
- **Search, sort & filter** — find dreams by keyword or filter by tag; sort by date or lucidity
- **Analytics view** — lucidity trend chart (last 28 sessions), tag distribution, top dream signs, and streak tracking
- **Export / Import** — back up all your dreams as JSON and restore them on any device

## Tech Stack

- **React 18** + **TypeScript** — component UI
- **Vite 5** — dev server and production bundler
- **Tailwind CSS 3** — custom Cyberpunk Surrealism theme (glassmorphism, neon glow animations)
- **localStorage** — 100% client-side persistence, no backend

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Other commands

```bash
npm run build     # type-check + production build → dist/
npm run preview   # serve the production build locally
npx tsc --noEmit  # type-check only
```

## Privacy

Every dream entry is stored exclusively in your browser's `localStorage` under the key `lucid-dream-journal-v1`. Nothing is ever sent to a server. Clearing your browser data will erase your journal — use the **Export** button regularly to keep a backup.
