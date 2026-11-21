# FlowCanvas

Visual workflow designer (Vite, React, TypeScript, React Flow, Zustand, Zod v4).
The spec lives in `docs/PROJECT_REQUIREMENTS.md` (what to build) and `docs/IMPLEMENTATION_GUIDE.md` (how to build it). Requirements win on *what*, the guide wins on *how*. Flag conflicts or ambiguity instead of improvising.

## Architecture

- `src/domain/` is pure TypeScript: no React, no store, nothing from `features/`.
- Node types are described once in `src/domain/nodes/registry.ts`. No `switch (node.kind)` elsewhere. UI-only details (icon, colour, summary, form) live in small parallel maps under `features/`.
- `toWorkflow` is the only mapper from React Flow nodes/edges to the domain `Workflow`.
- Validation is derived (debounced, memoised hook), never stored.
- Simulation is trace-then-play: `simulateWorkflow()` builds the full trace, the UI moves a cursor.
- Conditions use the structured rule builder. Never `eval`, `new Function` or string evaluators.
- Check current docs for `@xyflow/react` v12, Zustand v5 and Zod v4 before using an API.

## Code quality

- Write the minimum code that solves the problem. No speculative abstractions, unused options or "just in case" layers. Complex code only where the problem is complex.
- Extract shared logic when it is used twice, not before.
- No dead code, commented-out code, stray `console.log` or placeholder TODOs. No unused files.
- One responsibility per file, roughly under 200 lines per file and 40 lines per function.
- Lean components: logic goes into hooks or domain functions. Similar files share the same shape.
- TypeScript: no `any` (use `unknown` and narrow), no unjustified `!`, infer types with `z.infer`, prefer discriminated unions and `as const`.
- Names are natural and descriptive (`findUnreachableNodes`, `hasUnsavedChanges`, `handleDrop`). Booleans read as questions. No cryptic abbreviations or vague names.
- Comments explain *why*, briefly, like a note to a teammate. No banners, no boilerplate JSDoc, no emojis, no comments on every line. JSDoc only on exported domain functions whose behaviour isn't obvious.
- Prettier, zero ESLint warnings, consistent import order, named exports (default only where a tool needs it).
- `data-testid` only where E2E tests need it.
- Domain logic gets unit tests in the same phase it is written. Tests must be meaningful.

## Git

- Before every commit: `npm run typecheck`, `npm run lint` and `npm test` must pass (plus `npm run test:e2e` once E2E exists). Never commit broken code; the app must stay runnable.
- Conventional Commits (`feat(scope): …`, `fix:`, `test:`, `refactor:`, `docs:`, `chore:`, `perf:`). Imperative mood, subject at most 72 characters, no trailing period. Body only when the why isn't obvious.
- Small, focused commits, one logical change each.
- Never add AI attribution: no `Co-Authored-By` trailers, no "Generated with" footers, no AI mentions in commits, PRs, code, docs or README.
- Use the existing git identity. Never change `git config`.
- Never commit `node_modules`, `dist`, coverage, `.env` files or secrets.
- Don't push, force-push or rewrite history unless asked.
- Work phase by phase (`docs/IMPLEMENTATION_GUIDE.md` §8). At the end of each phase, summarise and wait for "continue".
