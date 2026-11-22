# Test results

Tests and coverage measured on 22 November 2026 at commit `0435cbb`. The performance numbers were measured at commit `f2075ce`; validation and simulation haven't changed since.

## Summary

| Requirement                        | Target       | Result                                   |                            |
| ---------------------------------- | ------------ | ---------------------------------------- | -------------------------- |
| Validation of a 500-step workflow  | under 50 ms  | 2.8 ms (median of 10)                    | Met                        |
| Simulation of a 100-step run       | under 20 ms  | 0.7 ms (median of 10)                    | Met                        |
| Smooth interaction with 200+ steps | smooth       | 59–60 fps at 200 steps; 49–59 fps at 500 | Met, see [canvas](#canvas) |
| Unit test coverage of domain logic | 80%+         | 99.0% of statements, 91.0% of branches   | Met                        |
| E2E tests for the main journeys    | all journeys | 15 tests, all passing 3 runs in a row    | Met                        |

## Environment

|         |                                                            |
| ------- | ---------------------------------------------------------- |
| CPU     | Intel Core i5-1135G7 at 2.40 GHz, 4 cores, 8 threads       |
| Memory  | 16 GB                                                      |
| OS      | Windows 11 Home 10.0.26300                                 |
| Node.js | 24.22.1                                                    |
| Browser | Chromium 159.0.8154.6, headless, through Playwright 1.65.1 |

## Unit tests

`npm test` runs 329 tests in 57 suites, all passing, in about 10 seconds.

Coverage of `src/domain`, where all the domain logic lives (`npm run test:coverage`):

| Statements      | Branches        | Functions       | Lines           |
| --------------- | --------------- | --------------- | --------------- |
| 99.0% (932/941) | 91.0% (447/491) | 99.7% (313/314) | 99.5% (835/839) |

What the domain tests cover:

| Module                     | Covered                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------- |
| `graph.ts`                 | Reachability, ancestors, and cycles: none, simple, starting later in the path, self-loop, several     |
| Validation rules           | A passing and a failing case for each rule, with the message and the highlighted steps                |
| `templates.ts`, `paths.ts` | Extracting and resolving templates, missing paths, nested objects and arrays                          |
| `evaluateCondition.ts`     | Every operator, numbers sent as text, empty values, all and any                                       |
| `simulateWorkflow.ts`      | Both branches, a failing action, failure paths, the delay clock, the growing context, the step limit  |
| `diffWorkflows.ts`         | Added, removed, changed and moved steps; connections matched by what they join                        |
| `layout.ts`                | Chains, branches, merges, loops and measured sizes; no overlaps and every connection pointing right   |
| `toSpec`, `fromSpec`       | Ajv checks each sample's export against the published JSON Schema; round trip; files that don't match |
| Store slices               | `addNode`, saving a version only when something changed, rollback recorded as a new version, undo     |

Component tests cover the parts with behaviour of their own, such as the rule builder, the problems panel, the simulation panel and version history. Store tests cover saving to browser storage and reading it back, including corrupt data and a full quota.

## E2E tests

`npm run test:e2e` builds the app and runs 15 Playwright tests against `vite preview`. All of them passed in three consecutive runs (`--repeat-each=3`, 45 of 45).

| Test                    | What it checks                                                                                                                                                                                                        |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build a flow            | Adds a trigger by clicking and an action by dragging, then draws a connection between their handles. The action's input lights up while the line is drawn, and the problems panel drops the "isn't connected" problem |
| Validation              | Connecting the last step back creates a loop. The error shows in the problems panel, the status badge and the step's card, then clears once the connection is removed                                                 |
| Simulation              | Runs a large invoice through the sample: 6 steps, the Yes branch, and run status on the canvas                                                                                                                        |
| Versions                | Saves v1, edits a rule, saves v2, compares v1 with the draft, restores v1, and checks that v3 exists with the original rule                                                                                           |
| Export                  | Downloads `order-fulfilment.json`, which is valid JSON with `specVersion` 1.1.0 and every step                                                                                                                        |
| Undo                    | Deletes a step, then undoes and redoes it, connections included                                                                                                                                                       |
| Tidy up                 | Drags the last step to the left of the first, tidies up so it's back on the right, and one undo puts it back                                                                                                          |
| Share link (2 tests)    | A copied link opens the same workflow in a fresh browser; a damaged link shows a message and changes nothing                                                                                                          |
| Keyboard only           | Builds, configures, validates, simulates and exports using only the keyboard                                                                                                                                          |
| Accessibility (5 tests) | axe finds no serious or critical violations on the blank canvas, the editor, the Simulation and History tabs, and the export dialog                                                                                   |

## Performance

### Validation and simulation

`npm run benchmark` times generated workflows: chains where every fourth step is a condition whose No path skips a step, and every action reads the trigger and an earlier action. Each measurement is the median of 10 runs after one warm-up run.

| Measurement             | Median  | Slowest  |
| ----------------------- | ------- | -------- |
| Validate 100 steps      | 1.20 ms | 2.58 ms  |
| Validate 500 steps      | 2.76 ms | 3.27 ms  |
| Validate 1,000 steps    | 5.88 ms | 14.18 ms |
| Simulate a 100-step run | 0.72 ms | 1.02 ms  |

The unit tests also check the two targets on every run: 500 steps validate in under 50 ms, and a 100-step run simulates in under 20 ms.

### Canvas

`npm run measure:canvas` imports a generated workflow through the Import button into a 1440×900 window. It waits a second for validation to finish, then records the time of every animation frame while it pans the canvas, drags a step and zooms with the wheel. "Load" is the time from choosing the file until every step is on the page. A frame over 50 ms counts as long, because that is where a stutter becomes noticeable.

The ranges cover three runs:

| Steps | Load       | Pan                                | Drag a step                 | Zoom                  |
| ----- | ---------- | ---------------------------------- | --------------------------- | --------------------- |
| 200   | 160–171 ms | 53–60 fps, slowest frame 17–200 ms | 59–60 fps, slowest 17–33 ms | 60 fps, slowest 17 ms |
| 500   | 414–433 ms | 49–52 fps, slowest 50–67 ms        | 58–59 fps, slowest 33–50 ms | 59 fps, slowest 33 ms |

- At 200 steps every interaction runs at 59–60 fps. Two of the three runs had a single slow frame (133 and 200 ms) at the start of the first pan. It didn't recur in six further pans, and it isn't larger at 500 steps, so it looks like a one-off pause, such as garbage collection, rather than rendering cost.
- At 500 steps dragging and zooming stay at 58–59 fps. Panning holds at about 50 fps, which is usable but visibly below 60. If larger workflows matter, React Flow's `onlyRenderVisibleElements` and a lighter minimap are the next things to try.
- The canvas follows React Flow's guidance: the step component is memoised, `nodeTypes` is defined once, and each step reads only its own values from the store and contexts.
- These numbers come from headless Chromium without a GPU. A desktop browser with hardware acceleration is likely to do at least as well.

## Build

`npm run build` produces about 640 kB of JavaScript (200 kB gzipped), split so that the libraries stay cached when only the app changes:

| Chunk                                                   | Size   | Gzipped |
| ------------------------------------------------------- | ------ | ------- |
| App                                                     | 107 kB | 34 kB   |
| React                                                   | 219 kB | 68 kB   |
| React Flow and d3                                       | 183 kB | 59 kB   |
| Other libraries (Zod, jsondiffpatch, Lucide and others) | 131 kB | 39 kB   |
| Styles                                                  | 54 kB  | 10 kB   |

## Reproducing the results

```sh
npm test                  # unit tests
npm run test:coverage     # unit tests with domain coverage
npm run test:e2e          # E2E tests against the production build
npm run benchmark         # validation and simulation timings
npm run build && npm run preview   # then, in a second terminal:
npm run measure:canvas    # canvas timings (pass another URL if preview isn't on port 4173)
```
