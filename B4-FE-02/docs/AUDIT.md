# Audit

A final audit before deploying, done on 22 November 2026 at commit `6b348d9` and finished at the commit that adds this file. Everything was checked again against the requirements (`PROJECT_REQUIREMENTS.md`), the implementation guide (`IMPLEMENTATION_GUIDE.md`), the project's code rules and the app itself. Each defect was fixed with a test in its own commit, or is listed under [accepted findings](#accepted-findings) with the reason.

## Method

| Area                 | How it was checked                                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Code rules           | A script built on the TypeScript compiler went through every tracked file: file and function length, import order, JSDoc placement, `any`, `!`, type assertions, default exports, exports and files nothing imports, TODOs, commented-out code, banners and emoji in comments, and `data-testid`. Searches for `console` calls and `eslint-disable` comments, a check that every dependency is used, then `tsc`, ESLint and Prettier |
| Architecture         | Imports of `src/domain`, `switch` statements on the node kind, the one mapper from the canvas to the domain, `eval`, `new Function` and raw HTML                                                                                                                                                                                                                                                                                     |
| Requirements         | Every functional and non-functional requirement, every acceptance criterion in both documents and the checklist in §13 of the requirements, each traced to a test or a check (see [traceability](#requirements-traceability))                                                                                                                                                                                                        |
| Working flow         | Sessions in the production build where features meet: switching workflows during a simulation or a comparison, undo around loads and restores, test cases across workflows, damaged saved data, deleting from lists, and editing while a run is shown                                                                                                                                                                                |
| Browsers and layout  | The whole end-to-end suite in Chromium, Firefox and Microsoft Edge; axe in Chromium and Firefox; screenshots of nine screens at 1280×720, 1440×900 and 1920×1080, checked for overlap, clipping and horizontal scrolling                                                                                                                                                                                                             |
| Folder structure     | The tree against the plan in §4 of the guide, the names of folders and files, and what each folder may import                                                                                                                                                                                                                                                                                                                        |
| Security, robustness | `npm audit`; escaping in the one place raw HTML is set; damaged storage; malformed imports and links                                                                                                                                                                                                                                                                                                                                 |
| Docs and history     | Every path, link and number in the docs against the code; every commit message against the conventions; tracked files                                                                                                                                                                                                                                                                                                                |
| Setup                | A fresh clone, installed and run with the README's steps                                                                                                                                                                                                                                                                                                                                                                             |

## Results

| Check                        | Result                                                                                                                                                                                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Type check, ESLint, Prettier | Pass, with no ESLint warnings                                                                                                                                                                                                                                                                                |
| Code rules script            | Pass, apart from the exceptions in [accepted findings](#accepted-findings). No `console` calls or `eslint-disable` comments. The dependencies no file names are needed all the same: peers of other packages (`@swc/core`, `@testing-library/dom`), type packages, and `prettier`, which the npm scripts run |
| Unit and component tests     | 426 pass. 99.6% of the statements and 92.1% of the branches in `src/domain` are covered                                                                                                                                                                                                                      |
| End-to-end tests             | 22 tests. All pass in Chromium and in Edge 157. In Firefox 15 pass and 7 are skipped because of Playwright limits there (A1, A2). The final suite passed three times in a row in both browsers, 111 of 111                                                                                                   |
| Accessibility (axe)          | No serious or critical violations on six screens in Chromium (the suite) and in Firefox (a separate run, A1)                                                                                                                                                                                                 |
| Layout                       | No overlap, clipping or horizontal scrolling on nine screens at three sizes                                                                                                                                                                                                                                  |
| `npm audit`                  | No known vulnerabilities in the app's dependencies. 18 moderate ones in test tooling (A4)                                                                                                                                                                                                                    |
| Fresh clone                  | `npm ci` took 22 seconds. The type check, lint, unit tests and build then passed, 73 seconds in all                                                                                                                                                                                                          |
| Commit history               | 144 commits including this one, by one author, all in Conventional Commits form, with no trailers. Eight subjects break a rule (A5)                                                                                                                                                                          |

## Fixed findings

Severity: **high** loses work or blocks a requirement, **medium** harms a group of users or leaves a requirement unchecked, **low** is about code quality, tests or docs.

| #   | Finding                                                                                                                                                                                                                                  | Severity | Fix                  |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------------------- |
| F1  | Saved data that didn't match the schema started the app afresh, and the next save replaced it, losing every workflow, version and test case for good. The message still spoke of a single workflow                                       | Medium   | `95c2561`, with test |
| F2  | Deleting a workflow, a test case or a step, or removing a rule or a header, removed the focused button, and focus fell back to the page itself. Keyboard and screen reader users lost their place                                        | Medium   | `b53de9a`, 5 tests   |
| F3  | The end-to-end tests only ran in Chromium, although Firefox is a supported browser                                                                                                                                                       | Medium   | `7339b6e`, `24b7671` |
| F4  | For 150 ms after a sample, an import or another workflow opened, the status badge showed the problems of the workflow before it                                                                                                          | Low      | `7a23381`, with test |
| F5  | The keyboard test relied on Tab wrapping past the end of the page. Headless Firefox has no address bar to land on, so it carries on from the last text selection, and the test never reached the canvas                                  | Low      | `a232ecf`            |
| F6  | FR-1.4's summaries on the step cards and AC-2a had no test                                                                                                                                                                               | Low      | `8da9232`            |
| F7  | The README didn't say that the end-to-end tests need Playwright's browsers installed, so they failed on a fresh clone                                                                                                                    | Low      | `7339b6e`            |
| F8  | The JSON diff is set as raw HTML, and its safety rested on the library escaping step names, with no test                                                                                                                                 | Low      | `d5c095f`            |
| F9  | JSDoc on nine things other than exported domain functions                                                                                                                                                                                | Low      | `13567e1`            |
| F10 | Imports out of order in 14 files                                                                                                                                                                                                         | Low      | `2499651`            |
| F11 | The same search for the trigger in the simulator, the exporter and the variable list                                                                                                                                                     | Low      | `4c08a43`, with test |
| F12 | 20 types and constants exported but used only in their own file                                                                                                                                                                          | Low      | `a615a40`            |
| F13 | Five components were well past 40 lines: the test case list, the key and value list, the playback controls, the rule row and the canvas. Parts of each moved into a component or hook of their own                                       | Low      | `5977cd8`            |
| F14 | `features/testing` held the test suite feature, next to `domain/testing`, which holds test helpers. The store's `historySlice` was the undo history, while `features/history` is version history. The docs' folder lists left out `undo` | Low      | `f74230b`            |
| F15 | FR-5.10's lock on editing during a run had no automated test. Writing one also corrected this audit's first notes, which had counted saving a version as locked                                                                          | Low      | `70c89c7`            |
| F16 | `ARCHITECTURE.md` said the validation result can't go stale, though it trails an edit by 150 ms by design. Test counts, coverage and timings in the README and `TEST_RESULTS.md` were out of date                                        | Low      | This commit          |

## Accepted findings

| #   | Finding                                                                                                                                                                                                                                                                                                                 | Reason                                                                                                                                                                                                                     |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1  | axe crashes Playwright's Firefox (159.0) on three screens. The cause was narrowed down to the browser: on a static page with no app code, reading an element's `ariaLabelledByElements` after Playwright has looked up a region by name crashes the page. The three screens are the ones reached through such a lookup  | A browser bug, not the app's. The accessibility tests are skipped in Firefox, and a separate run reached the same six screens with CSS and text locators instead: axe found no serious or critical violations there either |
| A2  | The share-link test can't run in Firefox, because Playwright can't grant clipboard access there                                                                                                                                                                                                                         | Checked by hand in Firefox: the copied link opened all nine steps in a fresh browser, with no errors. The damaged-link test runs in both browsers                                                                          |
| A3  | Before the last test was added, the inspector test failed once in Firefox in 210 runs                                                                                                                                                                                                                                   | It didn't come back in 34 further Firefox runs of that test, 20 of them on four parallel workers, or in the final three runs of the whole suite. The cause isn't known; it is worth watching                               |
| A4  | `npm audit` reports 18 moderate vulnerabilities, from two advisories in `glob` (GHSA-3g3m-2fjr-6pw4) and `minimatch` (GHSA-g3hv-75wg-m249)                                                                                                                                                                              | Both come from Jest's coverage tooling, only run on a developer's machine with patterns from the project's own config. The only fix offered moves Jest back a major version                                                |
| A5  | Six commit subjects are 73 to 75 characters long (`4d3eb78`, `f78c87e`, `0cc749b`, `b9d8216`, `ecf884f`, `aaae973`), and two use the type `style` (`569fb33`, `2499651`), which isn't in the project's list                                                                                                             | Fixing them would mean rewriting history                                                                                                                                                                                   |
| A6  | 24 functions are over 40 lines: 17 components of 41 to 54 lines that are mostly markup, such as one form or one card, and `Dialog` (62); `simulateWorkflow` (50, one loop) and `describeDiff` (41); the three store slice factories (53 to 86, one object of actions each); and a measuring function in `scripts/` (54) | Splitting them further would spread one form or one loop over several files without making any of it simpler. The five that were furthest over were shortened (F13)                                                        |
| A7  | Three files are over 200 lines: the Order fulfilment sample (204) and two test files (201 and 222)                                                                                                                                                                                                                      | Sample data and test cases, with no logic to split                                                                                                                                                                         |
| A8  | Four type assertions: three `as unknown` on Jest's asymmetric matchers in tests, and `nodeKinds as readonly string[]` so `includes` can check any string                                                                                                                                                                | Needed for the types of those library calls                                                                                                                                                                                |
| A9  | Seven exports only tests import: `evaluateRule`, the helpers in `domain/testing`, and the undo slice's `EDIT_PAUSE_MS` and `MAX_UNDO_STEPS`                                                                                                                                                                             | `evaluateRule` is tested on its own, the helpers exist for tests and the benchmark scripts, and the tests use the real limits rather than copies                                                                           |
| A10 | Below 1280 px wide, the top bar overflows                                                                                                                                                                                                                                                                               | The supported range is 1280 to 1920 px (AC-7d), and the README lists it as a limitation                                                                                                                                    |
| A11 | Unreadable saved data is kept as a copy (F1) but not repaired entry by entry                                                                                                                                                                                                                                            | The data is only written by the app. Salvaging the valid parts would be a lot of code for a rare case                                                                                                                      |
| A12 | The guide's Phase 8 suggests `data-testid` attributes                                                                                                                                                                                                                                                                   | The tests find elements by role and label, as a user would, so none were needed                                                                                                                                            |

## Requirements traceability

Status is **Met**, **Met with a deviation**, **Mostly**, **Partly** or **Open**, with the details alongside. Unit and component tests are named by file, end-to-end tests by spec.

### FR-1 Designer

| ID      | Status | Evidence                                                                                                                                                     |
| ------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-1.1  | Met    | `NodePalette.tsx`; `keyboard.spec`, `build-flow.spec`                                                                                                        |
| FR-1.2  | Met    | `build-flow.spec` drags an action onto the canvas                                                                                                            |
| FR-1.3  | Met    | `build-flow.spec` and `keyboard.spec` add steps by clicking                                                                                                  |
| FR-1.4  | Met    | `nodeAppearance.test` (summaries such as "POST /api/orders" and "Wait 2 days"), `inspector.spec`                                                             |
| FR-1.5  | Met    | Handles come from the registry; `connections.test`, `samples.test` ("only uses connections the editor would allow")                                          |
| FR-1.6  | Met    | `build-flow.spec` draws a connection between handles                                                                                                         |
| FR-1.7  | Met    | `connections.test` (itself, into a trigger, a second edge from one output)                                                                                   |
| FR-1.8  | Met    | `workflowSlice.test` (selection, duplicating), `NodeActions.test`, `undo.spec` (deleting a step with its connections), `NextStepFields.test` (ending a path) |
| FR-1.9  | Met    | React Flow's controls and minimap; `npm run measure:canvas` pans, drags and zooms (`TEST_RESULTS.md`)                                                        |
| FR-1.10 | Met    | `progress.test` (active, completed, failed, skipped); `validation.spec` ("1 problem" on the card)                                                            |
| FR-1.11 | Met    | Workflow settings in the inspector; `diffWorkflows.test` (name and description)                                                                              |
| FR-1.12 | Met    | `persistence.test` ("restores the exact graph after a reload"), `workflows.spec`                                                                             |
| FR-1.13 | Met    | Two samples; `samples.test`, `useLoadSample.test`                                                                                                            |
| AC-1a   | Met    | Checked by hand, and the five-step flow is built in `build-flow.spec` and `keyboard.spec`                                                                    |
| AC-1b   | Met    | `persistence.test`                                                                                                                                           |
| AC-1c   | Met    | `connections.test`                                                                                                                                           |

### FR-2 Inspector

| ID      | Status | Evidence                                                                                               |
| ------- | ------ | ------------------------------------------------------------------------------------------------------ |
| FR-2.1  | Met    | `Inspector.tsx` shows the step's form, or the workflow settings with nothing selected; `keyboard.spec` |
| FR-2.2  | Met    | `workflowSlice.test` ("replaces the details and settings of one node")                                 |
| FR-2.3  | Met    | `validateNodeConfig.test` (trigger settings), `variables.test` (the sample payload as data)            |
| FR-2.4  | Met    | `ConditionForm.test`, `evaluateCondition.test` (every operator, all and any)                           |
| FR-2.5  | Met    | `validateNodeConfig.test` (action settings, mock response), `StepInspector.test`                       |
| FR-2.6  | Met    | `validateNodeConfig.test` (delay settings), `simulateWorkflow.test` (durations and dates)              |
| FR-2.7  | Met    | `variables.test`, `references.test`                                                                    |
| FR-2.8  | Met    | `configChecks.test`, `ConditionForm.test` ("shows the problem next to the value")                      |
| FR-2.9  | Met    | `inspector.spec`, `versions.spec`                                                                      |
| FR-2.10 | Met    | `keyboard.spec`, axe on the editor, focus after removing a row (F2)                                    |
| AC-2a   | Met    | `inspector.spec`                                                                                       |
| AC-2b   | Met    | `validateNodeConfig.test` ("rejects a sample payload that is not valid JSON"), `config.test`           |
| AC-2c   | Met    | `variables.test` ("offers the trigger fields to an action after a condition, but nothing downstream")  |

### FR-3 Validation

| ID              | Status | Evidence                                                                                     |
| --------------- | ------ | -------------------------------------------------------------------------------------------- |
| FR-3.1, 3.2     | Met    | `structure.test` (checkTriggerCount)                                                         |
| FR-3.3          | Met    | `cycles.test`, `graph.test`, `validation.spec`                                               |
| FR-3.4, 3.5     | Met    | `connectivity.test`                                                                          |
| FR-3.6, 3.7     | Met    | `connectivity.test` (missing branches, several outgoing connections)                         |
| FR-3.8          | Met    | `config.test`, `validateNodeConfig.test`                                                     |
| FR-3.9–3.11     | Met    | `references.test`                                                                            |
| FR-3.12         | Met    | `structure.test` (checkEmptyWorkflow)                                                        |
| FR-3.13         | Met    | `ProblemsPanel.test` (clicking selects the steps, which are brought into view)               |
| FR-3.14         | Met    | `validateWorkflow.test` (issues by step and connection), `validation.spec`                   |
| FR-3.15         | Met    | `ValidationStatus.test`                                                                      |
| FR-3.16         | Met    | `SimulationPanel.test` ("refuses to run while the workflow has errors"), `ExportButton.test` |
| FR-3.17         | Met    | Every rule test checks its message                                                           |
| Debounced, live | Met    | `useWorkflowValidation.test`                                                                 |
| AC-3a–3c        | Met    | `validateWorkflow.test`, `references.test`                                                   |
| AC-3d           | Met    | `validateWorkflow.performance.test`; 2.7 ms for 500 steps in `TEST_RESULTS.md`               |

### FR-4 Versions

| ID          | Status | Evidence                                                                                  |
| ----------- | ------ | ----------------------------------------------------------------------------------------- |
| FR-4.1, 4.2 | Met    | `versionsSlice.test`, `SaveVersionButton.test`                                            |
| FR-4.3      | Met    | `HistoryPanel.test` (newest first, the current one marked), the "Changes since" indicator |
| FR-4.4      | Met    | `HistoryPanel.test`, `CanvasComparisonProvider.test`, `versions.spec`                     |
| FR-4.5      | Met    | `JsonDiff.tsx` with `jsondiffpatch`; `HistoryPanel.test`, `JsonDiff.test`                 |
| FR-4.6      | Met    | `describeDiff.test`, `diffWorkflows.test`; changes highlighted on the canvas              |
| FR-4.7, 4.8 | Met    | `versionsSlice.test`, `HistoryPanel.test` (asks first, then records the rollback)         |
| FR-4.9      | Met    | `persistence.test` ("keeps saved versions after a reload")                                |
| AC-4a, 4b   | Met    | `diffWorkflows.test`, `HistoryPanel.test`, `versionsSlice.test`, `versions.spec`          |

### FR-5 Simulation

| ID       | Status | Evidence                                                                                                                                                                                                                                                  |
| -------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-5.1   | Met    | `SimulationPanel.test` ("starts from the trigger's sample payload")                                                                                                                                                                                       |
| FR-5.2   | Met    | `SimulationPanel.test`                                                                                                                                                                                                                                    |
| FR-5.3   | Met    | `simulateWorkflow.test`                                                                                                                                                                                                                                   |
| FR-5.4   | Met    | `progress.test`, `simulation.spec`                                                                                                                                                                                                                        |
| FR-5.5   | Met    | `simulationSlice.test`; speeds 0.5×, 1×, 2× and 4×                                                                                                                                                                                                        |
| FR-5.6   | Met    | `SimulationPanel.test` (the clock, jumping to a clicked step)                                                                                                                                                                                             |
| FR-5.7   | Met    | `StepInspector.test`                                                                                                                                                                                                                                      |
| FR-5.8   | Met    | `simulateWorkflow.test` ("stops at an action whose mock response is an error"), `StepInspector.test`                                                                                                                                                      |
| FR-5.9   | Met    | `simulateWorkflow.test` (1,000 steps)                                                                                                                                                                                                                     |
| FR-5.10  | Met    | `simulation.spec` (blocks, tidy up and the name locked during a run, and unlocked after it), `simulationSlice.test`, `undoSlice.test` ("does nothing while a simulation is open"). Saving a version stays available, since it doesn't change the workflow |
| FR-5.11  | Met    | `testCasesSlice.test`, `SimulationPanel.test`, `test-suite.spec`                                                                                                                                                                                          |
| AC-5a–5c | Met    | `simulateWorkflow.test`, `SimulationPanel.test`, `StepInspector.test`                                                                                                                                                                                     |

### FR-6 Export

| ID     | Status               | Evidence                                                                                                                              |
| ------ | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| FR-6.1 | Met with a deviation | `export.spec`. `specVersion` is 1.1.0, raised in Phase 11 for failure paths; files written in 1.0.0 still import (`failurePath.test`) |
| FR-6.2 | Met                  | `toSpec.test`                                                                                                                         |
| FR-6.3 | Met                  | `schema/workflow-spec.v1.json`, `WORKFLOW_SPEC.md`; `specJsonSchema.test` checks it is up to date                                     |
| FR-6.4 | Met                  | `toSpec.test` ("explains what stops a workflow from being exported"), `ExportButton.test`                                             |
| FR-6.5 | Met                  | `ExportButton.test` (preview), Copy JSON in the export dialog                                                                         |
| FR-6.6 | Met                  | `fromSpec.test`, `useImportWorkflow.test`                                                                                             |
| FR-6.7 | Met                  | `toSpec.test` ("orders nodes from the trigger … however they were drawn")                                                             |
| AC-6a  | Met                  | `specJsonSchema.test` (Ajv)                                                                                                           |
| AC-6b  | Met                  | `fromSpec.test`                                                                                                                       |

### Non-functional requirements

| Category        | Status | Evidence                                                                                                                                                                                                                        |
| --------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Code quality    | Met    | `strict` and `noUncheckedIndexedAccess`; no `any`; ESLint and Prettier; `src/domain` imports nothing from React, the store or the features                                                                                      |
| Maintainability | Met    | A new kind of step is one definition file and one form, plus its name in `nodeKinds` and an entry in the registry, `nodeAppearance` and `nodeForms`. Those maps are typed over every kind, so the compiler points to each place |
| Performance     | Met    | `TEST_RESULTS.md`: 2.7 ms to validate 500 steps, 0.9 ms to simulate 100, 59–60 fps at 200 steps                                                                                                                                 |
| Reliability     | Met    | `persistence.test` (corrupt data, full storage), `useImportWorkflow.test`, `fromSpec.test`, `readBpmnXml.test`, `sharedLink.test`, `PanelErrorBoundary.test`                                                                    |
| Usability       | Met    | A toast for each action; destructive actions ask first (`confirm.test`, `WorkflowsButton.test`, `HistoryPanel.test`)                                                                                                            |
| Accessibility   | Met    | `keyboard.spec`, axe on six screens, focus after removals (F2). Colour is never the only signal: cards carry text tags, and problem connections are drawn thicker as well                                                       |
| Browser support | Met    | The suite in Chromium and Firefox (F3), and once in Edge 157                                                                                                                                                                    |
| Testing         | Met    | 99.6% of domain statements covered; 22 end-to-end tests                                                                                                                                                                         |
| Version control | Met    | 144 small commits in Conventional Commits form (A5)                                                                                                                                                                             |
| Documentation   | Met    | A fresh clone ran with the README's steps in well under five minutes                                                                                                                                                            |

### The guide's acceptance criteria

| ID         | Status | Evidence                                                                                                                                                                      |
| ---------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-7a      | Met    | No colour, radius or shadow outside the theme: no hex, `rgb` or arbitrary colour values in any component                                                                      |
| AC-7b      | Met    | `keyboard.spec`; shared focus, hover and disabled styles                                                                                                                      |
| AC-7c      | Met    | `accessibility.spec`, plus the Firefox run (A1)                                                                                                                               |
| AC-7d      | Met    | Screenshots of nine screens at three sizes (A10)                                                                                                                              |
| AC-10a–10d | Met    | `undoSlice.test`, `layout.test`, `sharedLink.test`, `urlCompression.test`, `undo.spec`, `tidy-up.spec`, `share-link.spec`                                                     |
| AC-11a–11d | Met    | `simulateWorkflow.failure.test`, `failurePath.test`, `runTestCases.test`, `measureCoverage.test`, `fromBpmn.test`, `failure-path.spec`, `test-suite.spec`, `bpmn-import.spec` |
| AC-12a–12d | Met    | `workflowsSlice.test`, `persistence.test`, `useImportWorkflow.test`, `WorkflowsButton.test`, `workflows.spec`, axe on the workflows dialog                                    |
| AC-13a–13d | Met    | This document, linked from the README                                                                                                                                         |

### Scope and the §13 checklist

| Item                                                       | Status | Notes                                                                                                                                                                                                |
| ---------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-1 to FR-6                                               | Met    | Above                                                                                                                                                                                                |
| Tests, results documented                                  | Met    | `TEST_RESULTS.md`                                                                                                                                                                                    |
| Performance measured and documented                        | Met    | `TEST_RESULTS.md`                                                                                                                                                                                    |
| README, ARCHITECTURE.md, WORKFLOW_SPEC.md, TEST_RESULTS.md | Met    | Paths, links and numbers checked                                                                                                                                                                     |
| Camunda samples and the BPMN mapping                       | Met    | Two samples; the mapping in `ARCHITECTURE.md`; the BPMN import stretch goal                                                                                                                          |
| Several workflows (assumption 2)                           | Met    | Phase 12                                                                                                                                                                                             |
| Stretch goals                                              | Mostly | Undo and redo, tidy up, BPMN import, failure paths and keyboard shortcuts are built. Parallel branches (left out by assumption 3), a templates gallery beyond the two samples, and dark mode are not |
| Deployed demo and screen recording                         | Partly | Deployed at <https://flowcanvas-woad.vercel.app>, where every step of `DEMO_SCRIPT.md` ran in a fresh browser. The screen recording is still to be made                                              |
| Presentation and reflection                                | Open   | Written by the author, outside the code                                                                                                                                                              |

## Working flow

| Session                                           | Result                                                                                                                                                                               |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Switching workflows during a simulation           | The run ends, the other workflow opens and editing works again                                                                                                                       |
| Switching workflows while comparing on the canvas | The comparison ends and doesn't come back on switching back; the draft is kept                                                                                                       |
| Undo right after opening another workflow         | Does nothing, since history starts afresh; the first workflow's edits are kept in its draft                                                                                          |
| Undo after restoring a version                    | Puts the draft back. The version the restore recorded stays, and "Changes since v3" shows                                                                                            |
| Test cases across workflows                       | Each workflow keeps its own; the mock event starts from the other workflow's sample payload                                                                                          |
| Damaged saved data                                | A message, a working blank workflow, and a copy of the old data (F1)                                                                                                                 |
| Deleting from lists with the keyboard             | Focus stays in a sensible place (F2)                                                                                                                                                 |
| Editing while a run is shown                      | Blocks, tidy up, renaming and undo are locked; saving a version still works, as it changes nothing. Restoring a version or importing ends the run first, as switching workflows does |
| Comparison tags and a simulation together         | The comparison tags are hidden while the run is shown, so the two don't mix                                                                                                          |

## Folder structure

The tree follows the plan in §4 of the guide. The differences are on purpose: one `CanvasNode` for every kind of step instead of a file per kind, since the registry and `nodeAppearance` describe the kinds; selectors next to the slices they read instead of a `selectors.ts`; and folders added by later phases (`domain/bpmn`, `domain/testing`, `features/testSuite`, `features/undo`, `features/workflows`).

- `src/domain` imports only `@/lib/ids`, `@/lib/json` and `@/lib/formatDuration`, which have no React or store code.
- `domain/testing` holds helpers for tests and the benchmark scripts. Nothing in the app imports it, so it isn't in the build.
- `features/undo` has one file. It stays a folder of its own to match the store's undo slice and keep it apart from version history.
- Two names were misleading and were changed (F14).

## Security and robustness

- No `eval`, `new Function` or string evaluation; conditions are structured rules.
- The JSON diff is the one place raw HTML is set. `jsondiffpatch` escapes every key and value, and a test now proves markup in a step name shows as text (F8).
- Imported files, shared links and BPMN files are parsed with schemas and rejected with a message when they don't fit (`fromSpec.test`, `sharedLink.test`, `readBpmnXml.test`).
- Storage that is full or damaged is reported, and the app keeps working (`persistence.test`, F1).
- Nothing is sent to a server: shared links carry the workflow in the URL fragment.
