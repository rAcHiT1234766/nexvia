# Test results

Tests, coverage and the validation and simulation timings measured on 22 November 2026 at commit `70c89c7`. The canvas measurements were taken at commit `87c1f3e`; only refactors have touched the canvas since.

## Summary

| Requirement                        | Target       | Result                                   |                            |
| ---------------------------------- | ------------ | ---------------------------------------- | -------------------------- |
| Validation of a 500-step workflow  | under 50 ms  | 2.7 ms (median of 10)                    | Met                        |
| Simulation of a 100-step run       | under 20 ms  | 0.9 ms (median of 10)                    | Met                        |
| Smooth interaction with 200+ steps | smooth       | 59–60 fps at 200 steps; 42–59 fps at 500 | Met, see [canvas](#canvas) |
| Unit test coverage of domain logic | 80%+         | 99.6% of statements, 92.1% of branches   | Met                        |
| E2E tests for the main journeys    | all journeys | 22 tests in Chromium and Firefox         | Met, see [E2E](#e2e-tests) |

## Environment

|         |                                                                              |
| ------- | ---------------------------------------------------------------------------- |
| CPU     | Intel Core i5-1135G7 at 2.40 GHz, 4 cores, 8 threads                         |
| Memory  | 16 GB                                                                        |
| OS      | Windows 11 Home 10.0.26300                                                   |
| Node.js | 24.22.1                                                                      |
| Browser | Chromium 159.0.8154.6 and Firefox 159.0, headless, through Playwright 1.65.1 |

## Unit tests

`npm test` runs 426 tests in 70 suites, all passing, in about 14 seconds.

Coverage of `src/domain`, where all the domain logic lives (`npm run test:coverage`):

| Statements        | Branches        | Functions       | Lines           |
| ----------------- | --------------- | --------------- | --------------- |
| 99.6% (1073/1077) | 92.1% (562/610) | 99.7% (354/355) | 99.7% (963/966) |

What the domain tests cover:

| Module                            | Covered                                                                                                                                                   |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `graph.ts`                        | Reachability, ancestors, and cycles: none, simple, starting later in the path, self-loop, several                                                         |
| Validation rules                  | A passing and a failing case for each rule, with the message and the highlighted steps                                                                    |
| `templates.ts`, `paths.ts`        | Extracting and resolving templates, missing paths, nested objects and arrays                                                                              |
| `evaluateCondition.ts`            | Every operator, numbers sent as text, empty values, all and any                                                                                           |
| `simulateWorkflow.ts`             | Both branches, a failing action, failure paths, the delay clock, the growing context, the step limit                                                      |
| `diffWorkflows.ts`                | Added, removed, changed and moved steps; connections matched by what they join                                                                            |
| `layout.ts`                       | Chains, branches, merges, loops, failure paths and measured sizes; no overlaps, every connection pointing right                                           |
| `runTestCases`, `measureCoverage` | Expected results that pass or fail by step and by outcome; paths and steps no run reached                                                                 |
| `bpmn/`                           | Every supported element, merge gateways passed through, simple and complex conditions, timer durations, what's left out, positions                        |
| `toSpec`, `fromSpec`              | Ajv checks each sample's export against the published JSON Schema; round trip; failure paths; 1.0.0 files; files that don't match                         |
| Store slices                      | `addNode`, saving a version only when something changed, rollback recorded as a new version, undo, expected results, keeping and deleting other workflows |

Component tests cover the parts with behaviour of their own, such as the rule builder, the problems panel, the simulation panel, the test suite, version history, the workflows dialog, the summaries on the step cards and where focus goes after something is deleted. The BPMN reader is tested against the fixture files in `tests/fixtures/bpmn`. Store tests cover saving to browser storage and reading it back, including corrupt data, a full quota and data saved before the list of workflows existed.

## E2E tests

`npm run test:e2e` builds the app and runs 22 Playwright tests against `vite preview`, in Chromium and in Firefox. Chromium stands in for Chrome and Edge, which share its engine; the suite also passed once in Microsoft Edge 157.

Firefox skips seven tests because of limits in Playwright's Firefox build rather than in the app: it can't grant clipboard access to the share-link test, and axe crashes it on screens reached through a lookup of a region by name. The same axe checks were run in Firefox separately, reaching each screen another way, with no serious or critical violations (see [`AUDIT.md`](AUDIT.md)).

The final suite passed three times in a row in both browsers (`--repeat-each=3`, 111 of 111). Two earlier runs of the 21 tests before it passed 209 of 210; the one failure, the inspector test in Firefox, didn't come back in 34 further runs of that test.

| Test                    | What it checks                                                                                                                                                                                                        |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build a flow            | Adds a trigger by clicking and an action by dragging, then draws a connection between their handles. The action's input lights up while the line is drawn, and the problems panel drops the "isn't connected" problem |
| Validation              | Connecting the last step back creates a loop. The error shows in the problems panel, the status badge and the step's card, then clears once the connection is removed                                                 |
| Simulation              | Runs a large invoice through the sample: 6 steps, the Yes branch, and run status on the canvas. A second test checks that the blocks, tidy up and the workflow name are locked during a run and unlocked after it     |
| Failure path            | Makes the shipping service fail in the order sample: the run takes the On failure path to the alert, and the canvas marks the step as failed                                                                          |
| Test suite              | Saves two test cases and an expected result, shows coverage going from 1 of 2 paths to 2 of 2 and the untested path on the canvas, then turns the test red with an edit                                               |
| BPMN import             | Imports both fixtures through the Import button: the steps and paths of the invoice approval, and the parts of the order handling that were left out                                                                  |
| Versions                | Saves v1, edits a rule, saves v2, compares v1 with the draft, restores v1, and checks that v3 exists with the original rule                                                                                           |
| Export                  | Downloads `order-fulfilment.json`, which is valid JSON with `specVersion` 1.1.0 and every step                                                                                                                        |
| Inspector               | Changes a rule's operator and value, and checks that the condition's summary on the canvas follows as it is typed                                                                                                     |
| Undo                    | Deletes a step, then undoes and redoes it, connections included                                                                                                                                                       |
| Tidy up                 | Drags the last step to the left of the first, tidies up so it's back on the right, and one undo puts it back                                                                                                          |
| Workflows               | Starts a second workflow, reloads, finds both in the list with their step counts, opens the first and deletes the second                                                                                              |
| Share link (2 tests)    | A copied link opens the same workflow in a fresh browser; a damaged link shows a message and changes nothing                                                                                                          |
| Keyboard only           | Builds, configures, validates, simulates and exports using only the keyboard                                                                                                                                          |
| Accessibility (6 tests) | axe finds no serious or critical violations on the blank canvas, the editor, the Simulation and History tabs, the export dialog and the workflows dialog                                                              |

## Performance

### Validation and simulation

`npm run benchmark` times generated workflows: chains where every fourth step is a condition whose No path skips a step, and every action reads the trigger and an earlier action. Each measurement is the median of 10 runs after one warm-up run.

| Measurement             | Median  | Slowest  |
| ----------------------- | ------- | -------- |
| Validate 100 steps      | 0.90 ms | 2.78 ms  |
| Validate 500 steps      | 2.74 ms | 3.04 ms  |
| Validate 1,000 steps    | 6.30 ms | 13.02 ms |
| Simulate a 100-step run | 0.87 ms | 0.95 ms  |

The unit tests also check the two targets on every run: 500 steps validate in under 50 ms, and a 100-step run simulates in under 20 ms.

### Canvas

`npm run measure:canvas` imports a generated workflow through the Import button into a 1440×900 window. It waits a second for validation to finish, then records the time of every animation frame while it pans the canvas, drags a step and zooms with the wheel. "Load" is the time from choosing the file until every step is on the page. A frame over 50 ms counts as long, because that is where a stutter becomes noticeable.

The ranges cover three runs:

| Steps | Load       | Pan                          | Drag a step                 | Zoom                  |
| ----- | ---------- | ---------------------------- | --------------------------- | --------------------- |
| 200   | 156–245 ms | 60 fps, slowest frame 17 ms  | 59–60 fps, slowest 17–33 ms | 60 fps, slowest 17 ms |
| 500   | 461–550 ms | 42–50 fps, slowest 50–317 ms | 56–59 fps, slowest 33–50 ms | 59 fps, slowest 33 ms |

- At 200 steps every interaction runs at 59–60 fps, with no long frames.
- At 500 steps dragging and zooming stay at 56–59 fps. Panning drops to 42–50 fps, which is usable but visibly below 60. It was 49–52 fps before every action card gained its On failure output, so the extra elements on the page cost a few frames. One run had a single 317 ms frame at the start of the pan, which looks like a one-off pause rather than rendering cost. If larger workflows matter, React Flow's `onlyRenderVisibleElements` and a lighter minimap are the next things to try.
- The canvas follows React Flow's guidance: the step component is memoised, `nodeTypes` is defined once, and each step reads only its own values from the store and contexts.
- These numbers come from headless Chromium without a GPU. A desktop browser with hardware acceleration is likely to do at least as well.

## Build

`npm run build` produces about 664 kB of JavaScript (209 kB gzipped), split so that the libraries stay cached when only the app changes:

| Chunk                                                   | Size   | Gzipped |
| ------------------------------------------------------- | ------ | ------- |
| App                                                     | 128 kB | 41 kB   |
| React                                                   | 219 kB | 68 kB   |
| React Flow and d3                                       | 183 kB | 59 kB   |
| Other libraries (Zod, jsondiffpatch, Lucide and others) | 133 kB | 40 kB   |
| Styles                                                  | 55 kB  | 10 kB   |

## Reproducing the results

```sh
npm test                  # unit tests
npm run test:coverage     # unit tests with domain coverage
npm run test:e2e          # E2E tests against the production build
npm run benchmark         # validation and simulation timings
npm run build && npm run preview   # then, in a second terminal:
npm run measure:canvas    # canvas timings (pass another URL if preview isn't on port 4173)
```
