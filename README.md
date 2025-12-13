# GCP Services Academy

Learn the top 100 Google Cloud services with an interactive explorer, deep-dive tabs, quizzes, flashcards, and labs. Built with Next.js (App Router), TypeScript, Tailwind (v4), shadcn-style components, Zustand, and local JSON seed data.

## Quick start

```bash
npm install
npm run dev
```

- Browse the explorer at http://localhost:3000/services
- Compare services at http://localhost:3000/compare
- Learning paths: http://localhost:3000/paths
- Progress dashboard: http://localhost:3000/progress
- Tests: `npm test` (Vitest + Testing Library)

## Project structure

- `src/app/page.tsx` – landing page and featured services
- `src/app/services/page.tsx` – explorer shell with sidebar + detail tabs
- `src/app/services/[id]/page.tsx` – shareable deep link for a service
- `src/app/compare/page.tsx` – side-by-side comparison table
- `src/app/paths/page.tsx` – curated learning paths
- `src/app/progress/page.tsx` – progress export/import and summary
- `src/components/ServiceSidebar.tsx` – collapsible sidebar with search & filters
- `src/components/ServiceDetailTabs.tsx` – tabbed detail view, quiz, flashcards, lab checklist
- `src/components/MarkdownViewer.tsx` – markdown rendering with copy buttons and code highlight
- `src/data/services.ts` – 100-service seed data and TypeScript model
- `src/lib/docTemplates.ts` – content templates used to generate consistent sections
- `src/lib/filtering.ts` – filter/search helpers (unit-tested)
- `src/lib/storage.ts` – localStorage helpers for progress import/export
- `src/store/useProgressStore.ts` – Zustand store with persistence
- `__tests__/` – filtering tests and snapshot of the detail view

## Content model

`src/data/services.ts` defines the `ServiceDoc` shape and exports the `services` array. Each service includes:
- metadata: id, name, category, difficulty, tags, shortSummary, flags
- sections: overview, setup, pricing, security, patterns, examples, troubleshooting, quiz (questions + flashcards), lab checklist
- relatedServices: auto-linked by category

Content strings use markdown and are generated via `src/lib/docTemplates.ts` for consistency (cost knobs, setup steps, pricing notes, etc.).

## Adding or updating services

1) Edit `src/data/services.ts` to add a new `ServiceSeed` entry or adjust metadata.
2) If you need a new content pattern, add a profile in `src/lib/docTemplates.ts` and reference it from the seed.
3) Keep `lastUpdated` and flags (`freeTierFriendly`, `examRelevant`) current.
4) Run `npm test` and `npm run lint` to verify data and components.

## Authoring guidelines

- Use clear, actionable language; avoid placeholder text and unverified pricing numbers. Describe pricing levers instead of exact rates.
- Follow the structure in `docTemplates` (What it is, When to use/not, Key concepts, Setup, Pricing, Security/IAM, Patterns, Examples, Troubleshooting, Quiz/Flashcards, Lab).
- Prefer least-privilege IAM guidance and call out cost knobs and gotchas.

## Notes

- Progress is stored in `localStorage` (no auth required). Import/export JSON from `/progress`.
- Keyboard navigation works in the sidebar (up/down + enter). Sidebar collapses on small screens.
- Comparison view supports up to three services at once.
