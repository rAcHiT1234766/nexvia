# FlowCanvas

FlowCanvas is a visual workflow designer for people who know their business processes but don't write code. You draw a process from triggers, conditions, actions and delays, and FlowCanvas checks it as you go. You can run it with mock data to see exactly which path it takes and why, keep test cases that rerun after every edit, keep a history of versions to compare and restore, and export a documented JSON spec that a backend orchestrator can run. Everything happens in the browser, with no account or server.

**Try it live: <https://flowcanvas-woad.vercel.app>**

![The FlowCanvas editor with the invoice approval sample](docs/screenshots/editor-1920x1080.png)

More screenshots, at 1280×720 and 1920×1080, are in [`docs/screenshots`](docs/screenshots).

## Features

**1. Designer**

- Four step types: trigger, condition (Yes and No paths), action (call an API, send an email, update a record) and delay.
- Add steps by dragging them from the Blocks panel or clicking them, and connect them by drawing edges.
- Connection rules apply while you draw: no step connects to itself, nothing leads into a trigger, and each output has one next step.
- Duplicate and delete steps, plus a minimap, zoom controls and collapsible panels.
- Undo and redo every change, from the top bar or with Ctrl/⌘+Z and Ctrl/⌘+Shift+Z.
- Tidy up: one click lays the workflow out from left to right, with each Yes path above its No path.
- "On failure" paths: an action can lead somewhere else when it fails, such as alerting a team.
- Keep as many workflows as you need. The Workflows list creates, opens and deletes them, and each one keeps its own versions and test cases.
- Two sample workflows, and a getting-started card on a blank canvas.
- Work is saved automatically in the browser.

**2. Inspector**

- A form for each step type.
- A rule builder for conditions, where every rule or any rule must match.
- HTTP method, URL, headers, query and body; email and record settings.
- A mock response for each action, used in simulations.
- A variable picker that inserts `{{trigger.order.id}}`-style references to earlier data.
- Inline errors next to the fields that cause them.
- "Next step" dropdowns, so steps can be connected without a mouse.

**3. Validation**

- Live checks:
  - one trigger;
  - every step reachable and connected;
  - every condition branch leads somewhere;
  - no loops;
  - required settings filled in;
  - variables that exist upstream;
  - valid JSON and dates.
- A problems panel where clicking a problem selects and centres the step.
- Markers on the steps and a status badge in the top bar.
- Errors block simulating and exporting, and the reason is shown.

**4. Versions**

- Save versions with an optional message.
- Compare any two versions, or a version with the current draft, as plain-language changes or a JSON diff.
- See on the canvas what has changed since a version.
- Restore an old version without losing history: the restore is recorded as a new version.

**5. Simulation**

- Run the workflow with a mock event and watch the path light up on the canvas.
- Play, pause, step forward and back, reset, and choose a speed from 0.5× to 4×.
- A timeline of the run, and each step's input, resolved parameters, output, logs and branch reason.
- A failing action takes its "On failure" path, or stops the run if it has none. Delays move a simulated clock, and loops stop at a step limit.
- Save mock events as test cases, with the result each run should give, like snapshot tests. They rerun after every edit, so a change that breaks one shows at once.
- Coverage says how many paths and steps the tests reach, and "Show untested paths" marks the rest on the canvas.

**6. Export and import**

- Export to a documented, versioned JSON format with a published JSON Schema.
- Preview the export, download it or copy it.
- Import a file to add the workflow to your list: exporting it again gives the same file.
- Import BPMN 2.0 files, the standard format that process modelling tools save. Start events, tasks, exclusive gateways, timer events and end events become steps; anything else is named rather than dropped silently.
- Copy a link that opens the workflow in any browser, test data included. The workflow travels in the link itself, so nothing is sent to a server.

## Quick start

Requires Node.js 22.12 or newer.

```sh
npm install
npm run dev
```

Then open the address Vite prints, usually <http://localhost:5173>, and start from a sample or add a trigger.

`npm run build` writes a static site to `dist`, which any static host can serve. The live demo is that build on Vercel.

## Scripts

| Script                   | What it does                                                              |
| ------------------------ | ------------------------------------------------------------------------- |
| `npm run dev`            | Start the Vite dev server                                                 |
| `npm run build`          | Type-check and build for production into `dist`                           |
| `npm run preview`        | Serve the production build                                                |
| `npm run typecheck`      | Run the TypeScript compiler without output                                |
| `npm run lint`           | Lint with ESLint (warnings fail the run)                                  |
| `npm run format`         | Format the codebase with Prettier                                         |
| `npm test`               | Run the Jest unit and component tests                                     |
| `npm run test:coverage`  | Run Jest with a coverage report for the domain logic                      |
| `npm run test:e2e`       | Build, then run the Playwright tests in Chromium and Firefox              |
| `npm run benchmark`      | Time validation and simulation on generated workflows                     |
| `npm run measure:canvas` | Measure canvas frame rates with large workflows (needs `npm run preview`) |
| `npm run schema`         | Regenerate `schema/workflow-spec.v1.json` from the spec's Zod schema      |

The end-to-end tests need Playwright's browsers. Install them once with `npx playwright install chromium firefox`.

## Project structure

```text
src/
  domain/        Pure TypeScript: workflow types, the node registry, graph searches,
                 validation rules, the simulator and test runner, version diffs, the
                 layout, the export format and the BPMN mapping
  store/         Zustand store (the open workflow, the other workflows, undo history,
                 versions, simulation, test cases), saving to localStorage, and
                 toWorkflow, the mapper from the canvas to the domain
  features/      The UI by feature: canvas, inspector, validation, simulation,
                 testSuite, history, undo, export, workflows
  components/    Shared UI: buttons, badges, tabs, tooltips, dialogs, empty states
  app/           The app shell: top bar, panels and the bottom panel's tabs
  lib/           Small helpers: toasts, confirmations, ids, formatting
  samples/       The two sample workflows
schema/          The published JSON Schema for exported files
scripts/         Schema generation, the benchmark and the canvas measurement
tests/e2e/       Playwright tests
tests/fixtures/  BPMN files for the import tests
docs/            Architecture, the export format, test results, the audit and screenshots
```

[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) explains how these fit together, with a diagram and the main design decisions. [`docs/WORKFLOW_SPEC.md`](docs/WORKFLOW_SPEC.md) documents the export format.

## Testing

- **426 unit and component tests** (Jest and React Testing Library). They cover 99.6% of the statements in the domain logic: every validation rule, the condition evaluator, the simulator and failure paths, the test runner and coverage, diffs, the layout, the export round trip, the BPMN mapping and the store, including undo and the list of workflows.
- **22 end-to-end tests** (Playwright, against the production build, in Chromium and Firefox):
  - the five main journeys: build a flow, catch and fix a loop, simulate, save, compare and restore versions, and export;
  - editing locked while a simulation is shown;
  - a step's summary on the canvas following its rule as it's edited;
  - undo and redo, tidying up, and opening a shared link in a fresh browser;
  - a run down a failure path, the test suite with coverage, and a BPMN import;
  - keeping several workflows through a reload, switching between them and deleting one;
  - a keyboard-only run through the whole app;
  - axe accessibility checks on the main screens.
- **Performance:** validating 500 steps takes about 3 ms (the target is 50 ms), and simulating a 100-step run under 1 ms (the target is 20 ms). The canvas stays at 59–60 fps with 200 steps.

Full results, coverage and measurements are in [`docs/TEST_RESULTS.md`](docs/TEST_RESULTS.md). [`docs/AUDIT.md`](docs/AUDIT.md) records the final audit: how the code, the requirements and the running app were checked, what was found and what was done about it.

## Known limitations

- **Data stays in this browser.** Workflows, versions and test cases are saved in `localStorage`, so they don't sync between browsers or devices and are lost if the browser's site data is cleared. Export files are the way to back up or share a workflow. If the saved data can't be read, FlowCanvas starts afresh and keeps a copy under the `flowcanvas-unreadable` key, so it can still be recovered by hand.
- **Version history keeps the latest 100 versions** of each workflow.
- **Undo history covers the open workflow for this session.** It isn't saved, so it starts empty after a reload or on opening another workflow. Saved versions are the way back further.
- **Simple paths only.** There are no parallel branches, and condition rules combine with all or any but can't be nested.
- **Simulation is mock only.** Actions return their configured mock responses; nothing is sent to real services.
- **Test cases only change the event.** Mock responses belong to the workflow, so one set of test cases can't make the same step both succeed and fail. So coverage always reports one way on as untested for an action with a failure path, and for a condition that only checks mock responses.
- **BPMN import covers a subset.** Parallel and inclusive gateways, subprocesses, boundary events and other elements are left out and named, conditions are read only when they are a single comparison such as `${amount > 10000}`, and tasks arrive without API or email settings.
- **Few keyboard shortcuts.** There are Delete and Ctrl/⌘+D for steps, and Ctrl/⌘+Z and Ctrl/⌘+Shift+Z for undo and redo. Everything else is reachable with Tab, including connections, through the inspector's "Next step" fields.
- **Very large workflows:** at 500 steps, panning the canvas drops to 42–50 fps.
- **Screens at least 1280 pixels wide.** Below that, the top bar no longer fits and the page scrolls sideways.

## Next steps

- Mock responses per test case, so a test can make a step fail and coverage can reach every path.
- Rendering only the visible steps, to keep panning smooth beyond 500 steps.
