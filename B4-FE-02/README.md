# FlowCanvas

A browser-based visual workflow designer: build business processes from triggers, conditions, actions and delays, validate them as you go, simulate runs with mock data, keep a version history, and export an orchestrator-ready JSON spec.

## Quick start

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

## Scripts

| Script                  | What it does                                          |
| ----------------------- | ----------------------------------------------------- |
| `npm run dev`           | Start the Vite dev server                             |
| `npm run build`         | Type-check and build for production                   |
| `npm run preview`       | Serve the production build                            |
| `npm run typecheck`     | Run the TypeScript compiler without output            |
| `npm run lint`          | Lint with ESLint (warnings fail the run)              |
| `npm run format`        | Format the codebase with Prettier                     |
| `npm test`              | Run the Jest unit and component tests                 |
| `npm run test:coverage` | Run Jest with a coverage report                       |
| `npm run test:e2e`      | Run the Playwright tests against the production build |

The full specification lives in [`docs/PROJECT_REQUIREMENTS.md`](docs/PROJECT_REQUIREMENTS.md) and [`docs/IMPLEMENTATION_GUIDE.md`](docs/IMPLEMENTATION_GUIDE.md).
