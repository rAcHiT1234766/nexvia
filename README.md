# Nexvia internship projects: B4-FE-01 and B4-FE-02

This repository holds both projects allotted to me in the frontend internship, each in its own
folder with its complete source code, tests, screenshots, documentation and presentation.

| Folder                 | Project        | In one sentence                                                                                  | Live                                                                                                |
| ---------------------- | -------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| [`B4-FE-01`](B4-FE-01) | **DashKit**    | An SDK that embeds white-labelled, permission-aware analytics dashboards inside another product. | [Demo app](https://dashkit-demo.onrender.com) · [Storybook](https://dashkit-storybook.onrender.com) |
| [`B4-FE-02`](B4-FE-02) | **FlowCanvas** | A visual workflow designer that checks, simulates, versions and exports business processes.      | [App](https://flowcanvas-woad.vercel.app)                                                           |

Each folder is the whole project as it was built, with its full commit history: every commit keeps
its original message, author and date, with its files moved into the folder. Commit references
inside the docs point to this repository's history.

The presentation recordings are in the Google Drive folder given with the submission.

## B4-FE-01: DashKit

DashKit puts analytics dashboards inside another company's product. A dashboard takes on that
product's brand, shows each signed-in user only the data they may see, filters across charts when
one is clicked, and can be rearranged and saved by the people allowed to edit it.

**Live:** the [demo app](https://dashkit-demo.onrender.com) is a fictional host product with the
dashboard on its Analytics page, the [plain HTML page](https://dashkit-demo.onrender.com/plain-html/)
embeds the same dashboard with one script tag, and [Storybook](https://dashkit-storybook.onrender.com)
shows every widget, a theming playground and the API reference. They run on Render's free plan, so
the first visit after a quiet spell can wait up to a minute while the API wakes.

**Stack:** React 19 (and 18), TypeScript, ECharts, react-grid-layout, Vite, Vitest, Playwright,
Storybook and a pnpm workspace, with a small Node data API signing JWTs for the demo.

**Architecture.** The SDK has three layers with one-way dependencies: a core with no React (types,
the query client, the filter store, themes and layouts), a React layer (the provider, the dashboard,
six widget types and the builder), and a custom element, `<dashkit-dashboard>`, that renders the
same React tree in a shadow root for pages without React. Every widget declares a query and one
query client sends them all with the user's token. The host's backend signs that token, and the API
applies the user's row and column scope before any filter runs, so the browser never decides what a
user may see. A dashboard is one JSON document that the viewer renders, the builder edits and the
API stores. Diagrams are in [`docs/ARCHITECTURE.md`](B4-FE-01/docs/ARCHITECTURE.md).

**Features**

- Two ways to embed from one codebase: `@dashkit/sdk` for React apps, or `dashkit.js` and one
  element for any page.
- White-label theming: light and dark colours, fonts, corner radius, logo and chart palette.
- Row- and column-level security enforced by the API from a signed token.
- Cross-filtering by clicking a chart, multi-select with Ctrl or Cmd, drill-down from a region to
  its countries, and filter lists above the grid.
- A dashboard builder for editors: drag or use the keyboard to move and resize, add and configure
  widgets, undo and redo, and save.
- Several dashboards per tenant with a picker, CSV export inside the user's scope, and six widget
  types including a map.
- Responsive to its own container, from a phone to a wide screen, with a data table behind every
  chart for keyboard and screen-reader users.

**Run it** (Node.js 24 or later and pnpm 12; ports 4000 and 5173 free):

```sh
cd B4-FE-01
pnpm install
pnpm dev                                    # API on :4000, demo app on http://localhost:5173
pnpm lint && pnpm typecheck && pnpm test    # static checks, unit and component tests
pnpm test:e2e                               # first: pnpm exec playwright install chromium firefox webkit
```

**Results:** 528 unit, component and type tests and 108 end-to-end tests in Chromium, Firefox and
WebKit; 99.6% line coverage of the SDK core; first chart in a median 155 ms and a cross-filter in
257 ms; 222.7 kB gzipped added to a host's bundle (target 300 kB).

| Document                                                                                                                                              | What it covers                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| [README](B4-FE-01/README.md)                                                                                                                          | Setup, features, quick start for integrators, the security model |
| [ARCHITECTURE](B4-FE-01/docs/ARCHITECTURE.md) · [API](B4-FE-01/docs/API.md)                                                                           | Diagrams; the SDK API, the HTTP API and the data model           |
| [TEST_REPORT](B4-FE-01/docs/TEST_REPORT.md) · [PERFORMANCE](B4-FE-01/docs/PERFORMANCE.md)                                                             | Test results and measured performance                            |
| [DECISIONS](B4-FE-01/docs/DECISIONS.md) · [LEARNING_LOG](B4-FE-01/docs/LEARNING_LOG.md) · [PROGRESS](B4-FE-01/docs/PROGRESS.md)                       | Every choice made, what was learned, and progress by phase       |
| [Slides](B4-FE-01/docs/DashKit-presentation.pptx) · [PRESENTATION](B4-FE-01/docs/PRESENTATION.md) · [SPEAKER_SCRIPT](B4-FE-01/docs/SPEAKER_SCRIPT.md) | The presentation and its script                                  |
| [REFLECTION](B4-FE-01/docs/REFLECTION.md)                                                                                                             | My individual reflection                                         |

## B4-FE-02: FlowCanvas

FlowCanvas is a visual workflow designer for people who know their business processes but don't
write code. You draw a process from triggers, conditions, actions and delays, and FlowCanvas checks
it as you go. You can run it with mock data to see which path it takes and why, keep test cases that
rerun after every edit, keep versions to compare and restore, and export a documented JSON spec
that a backend orchestrator could run. Everything happens in the browser, with no account or server.

**Live:** <https://flowcanvas-woad.vercel.app>

**Stack:** React, TypeScript, Vite, React Flow, Zustand, Zod, Tailwind CSS, Jest with React Testing
Library, and Playwright.

**Architecture.** Three layers, each depending only on the one below: the UI (React and React Flow),
the store (Zustand, saved to `localStorage`) and the domain, which is pure TypeScript with the
validation rules, the simulator, the diff, the export format and the BPMN mapping. One function,
`toWorkflow`, is the only bridge from the canvas to the domain. Step types are described once in a
registry that validation, the simulator, the variable picker and the exporter all read. Validation
is derived from the workflow rather than stored, and a simulation computes the whole trace first and
then plays it back. Diagrams are in [`docs/ARCHITECTURE.md`](B4-FE-02/docs/ARCHITECTURE.md).

**Features**

- A canvas with four step types, connection rules, undo and redo, one-click tidy up, failure paths,
  several workflows and two samples.
- An inspector with a form per step, a rule builder for conditions and a picker for variables from
  earlier steps.
- Live validation: one trigger, reachable steps, complete branches, no loops, required settings and
  variables that exist upstream, with a problems panel and markers on the canvas.
- Versions with messages, comparisons in plain words or as a JSON diff, and restore without losing
  history.
- Simulation with play, pause, step and speed controls, each step's input and output, and test
  cases with path coverage.
- Export to a versioned JSON format with a published JSON Schema, BPMN 2.0 import, and share links.

**Run it** (Node.js 22.12 or later):

```sh
cd B4-FE-02
npm install
npm run dev                                         # then open http://localhost:5173
npm run typecheck && npm run lint && npm test       # static checks, unit and component tests
npm run test:e2e                                    # first: npx playwright install chromium firefox
```

**Results:** 426 unit and component tests covering 99.6% of the domain logic, and 22 end-to-end
tests in Chromium and Firefox including a keyboard-only run and axe checks; validating 500 steps
takes about 3 ms (target 50 ms) and simulating 100 steps under 1 ms (target 20 ms).

| Document                                                                                                           | What it covers                                                  |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| [README](B4-FE-02/README.md)                                                                                       | Features, setup, scripts, structure, testing and limitations    |
| [ARCHITECTURE](B4-FE-02/docs/ARCHITECTURE.md) · [WORKFLOW_SPEC](B4-FE-02/docs/WORKFLOW_SPEC.md)                    | Diagrams and key decisions; the export format and its schema    |
| [TEST_RESULTS](B4-FE-02/docs/TEST_RESULTS.md) · [AUDIT](B4-FE-02/docs/AUDIT.md)                                    | Test results and measurements; the final audit before deploying |
| [Slides](B4-FE-02/docs/FlowCanvas-presentation.pptx) · [PRESENTATION_SCRIPT](B4-FE-02/docs/PRESENTATION_SCRIPT.md) | The presentation and its script                                 |
| [REFLECTION](B4-FE-02/docs/REFLECTION.md)                                                                          | My individual reflection                                        |

## About this repository

- Each project keeps its own tooling, lockfile and settings inside its folder, so it installs and
  runs on its own.
- DashKit's CI workflow is kept in `B4-FE-01/.github`. GitHub only runs workflows from the root of a
  repository, so it ran in DashKit's original repository rather than here.
