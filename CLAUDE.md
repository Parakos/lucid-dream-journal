# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start Vite dev server (localhost:5173)
npm run build     # tsc type-check + Vite production build → dist/
npm run preview   # serve the production build locally
npx tsc --noEmit  # type-check only, no output files
```

There are no tests or linters configured. Before shipping any change, run `npx tsc --noEmit` to confirm zero type errors, then `npm run build` to confirm a clean production bundle.

## Git workflow

The remote is `https://github.com/Parakos/lucid-dream-journal` (main branch).

After every meaningful set of changes, commit and push:
```bash
git add <changed files>
git commit -m "short description"
git push origin main
```

Do this automatically whenever a feature, fix, or refactor is complete — don't wait to be asked. Always run `npx tsc --noEmit` before committing.

## Architecture

### Data model — `src/types/dream.ts`
Single source of truth for all TypeScript interfaces. `DreamEntry` is the persisted record; `DreamFormData` is a `Pick<>` of the editable fields used by the form before an entry is committed. `DreamStore` is the top-level shape written to `localStorage` (schema `version: 1`).

### Persistence — `src/utils/storage.ts` + `src/hooks/useDreams.ts`
All data lives in `localStorage` under the key `lucid-dream-journal-v1`. `storage.ts` handles raw get/set with schema validation. `useDreams` is the only place that calls `setEntries`; a `useEffect` syncs to storage on every change. There is no server, no auth, no network calls.

The hook also exposes `mergeImport` (adds entries whose IDs don't already exist) and `replaceAll` (full overwrite) used by the import flow.

A separate localStorage key `lucid-dream-journal-draft` holds the in-progress create form, written with a 600 ms debounce and cleared on successful submit. This key is only touched by `DreamForm` in create mode.

### Dream sign detection — `src/utils/dreamSignParser.ts`
`parseDreamSigns(text)` runs prefix-matching regex against `src/constants/dreamSigns.ts` and returns `DreamSignMatch[]` (word + start/end indices). Results are stored on the entry at save time — never re-computed on render. `highlightSigns(text, signs)` produces a flat segment array (`{ text, isSign }[]`) consumed directly as React spans in `NarrativeText` inside `DreamCard`; no `dangerouslySetInnerHTML`.

### Component hierarchy
```
App
├── Tab bar + Export/Import controls (inline, no sub-component)
├── DreamForm          ← create mode (with draft restore) or edit mode
├── DreamFeed          ← filters/sort/search, stats bar
│   └── DreamCard      ← view mode or inline edit (embeds DreamForm in edit mode)
└── AnalyticsView      ← pure display, receives entries[] as prop
```
`AppShell` owns the cosmic background layers (radial gradient, grid, scanline, ambient orbs) and the `Header` (logo + Reality Check widget). It is a static layout wrapper with no state.

### Theme system — `tailwind.config.ts`
Custom tokens worth knowing:
- **Colors**: `void` (deepest bg), `surface`, `panel`, `neon-indigo/purple/crimson/gold/cyan`, `glass-edge`
- **Shadows**: `glow-{indigo,purple,crimson,gold,cyan}`, `glass`, `glass-lg`
- **Animations**: `breathe-{indigo,gold,purple,crimson,cyan}` (pulsing box-shadow keyframes used on high-lucidity/nightmare/vivid cards), `drift`, `flicker`, `scanline`, `slide-up`, `fade-in`
- **Utility classes** (defined in `src/index.css` `@layer components`): `.glass-input`, `.btn-primary`, `.btn-ghost`

### Card theming
`resolveTheme(entry)` in `DreamCard` maps lucidity level + tags to an animation class and accent colours. Priority: gold breathing (level ≥ 9 or Lucid) → indigo breathing (level 7–8 or Lucid) → crimson breathing (Nightmare) → cyan breathing (Vivid) → static glass.

### Analytics chart — `src/components/analytics/AnalyticsView.tsx`
Pure SVG, no charting library. Fixed `viewBox="0 0 560 200"` with padding constants `PAD`. Entries are aggregated by date (max lucidity per day), sorted ascending, last 28 days. The smooth line uses cubic-bezier interpolation (`smoothPath`); the filled area closes at the bottom of the plot. Dot colours are determined by `dotColor(level)` matching the card theme palette.

### Export / Import — `src/utils/exportImport.ts`
`exportDreams` builds a `Blob` and triggers a synthetic `<a>` click. `parseImportFile` accepts both a bare `DreamEntry[]` array and a full `DreamStore` envelope. Validation is done with `isValidEntry` before any data is committed. The confirmation banner and merge/replace logic live in `App.tsx` via `importResult` state.
