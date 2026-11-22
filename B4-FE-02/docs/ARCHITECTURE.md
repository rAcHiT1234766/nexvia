# Architecture

FlowCanvas is a single-page app that runs entirely in the browser. There is no backend: the workflows, their version histories and saved test cases live in `localStorage`, and the export is a file the user downloads.

The code is split into three layers. The **domain** knows what a workflow is and what it means: the rules, the simulator, the diff and the export format. The **store** holds the current state and saves it. The **UI** shows the state and turns user actions into store updates. Each layer only depends on the ones below it.

## Modules and data flow

```mermaid
flowchart LR
  subgraph UI["UI: React (src/app, src/features)"]
    Palette[Blocks panel]
    Canvas[Canvas<br/>React Flow]
    Inspector[Inspector]
    Problems[Problems panel]
    SimPanel[Simulation panel]
    History[History panel]
    Files[Export and import]
    List[Workflows dialog]
  end

  subgraph Derived["Derived in hooks"]
    Validation[Validation result<br/>debounced]
    Comparison[Changes since a version]
    Tests[Test results and coverage]
  end

  subgraph State["State: Zustand (src/store)"]
    WS[workflow slice<br/>meta, nodes, edges]
    OW[workflows slice<br/>other drafts]
    VS[versions slice]
    SS[simulation slice<br/>run, cursor, speed]
    TC[test cases slice]
    HS[undo history]
    Mapper{{toWorkflow}}
  end

  subgraph Domain["Domain: pure TypeScript (src/domain)"]
    Registry[Node registry]
    GraphRules[Graph and connection rules]
    Validate[validateWorkflow]
    Simulate[simulateWorkflow]
    Diff[diffWorkflows]
    Spec[toSpec / fromSpec]
    Bpmn[fromBpmn]
    RunTests[runTestCases<br/>measureCoverage]
    Layout[layoutWorkflow]
  end

  Storage[(localStorage)]

  Palette & Canvas & Inspector --> WS
  WS --> Mapper
  WS <--> HS
  Canvas --> Layout --> WS
  Mapper --> Validate --> Validation
  Validation --> Problems & Canvas
  SimPanel --> Simulate --> SS --> Canvas
  History <--> VS
  VS --> Diff --> Comparison --> Canvas
  Files <--> Spec
  Files --> Bpmn
  Validation & TC --> RunTests --> Tests --> SimPanel & Canvas
  RunTests --> Simulate
  List --> OW <--> WS
  WS & OW & VS & TC <--> Storage
  Validate & Simulate & Spec --> Registry
  Validate & Simulate --> GraphRules
```

In one sentence: user actions update the store, the store saves itself, and everything else (problems, simulation traces, diffs, exports) is computed from the store by domain functions and rendered by the UI.

## Layers

| Folder           | Responsibility                                                                                                                                                                                                                                                                                                                          |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/domain`     | Pure TypeScript with no React or store imports: the workflow types and Zod schemas, the node registry, graph searches, connection rules, variables and templates, validation rules, the simulator, the test runner and coverage, version diffs, the automatic layout, the export format and the BPMN mapping. All of it is unit tested. |
| `src/store`      | The Zustand store, made of slices for the open workflow, the drafts of the others, undo history, versions, the simulation and test cases, plus a small separate store for which panels and tabs are open. It saves to `localStorage` and owns `toWorkflow`, the only mapper from React Flow's nodes and edges to the domain `Workflow`. |
| `src/features`   | One folder per feature (canvas, inspector, validation, simulation, testSuite, history, undo, export, workflows). Components stay small; their logic lives in hooks next to them or in the domain.                                                                                                                                       |
| `src/components` | Shared UI: buttons, badges, tabs, tooltips, dialogs, empty states and the panel error boundary.                                                                                                                                                                                                                                         |
| `src/app`        | The shell: top bar, panel layout and the bottom panel's tabs.                                                                                                                                                                                                                                                                           |
| `src/lib`        | Small helpers with no domain knowledge, such as toasts, confirmations, ids and the guard on storage writes.                                                                                                                                                                                                                             |

## The node registry

Each node type (trigger, condition, action, delay) is described once, in `src/domain/nodes/registry.ts`. A definition says everything the rest of the app needs to know about that type:

- its label, whether it accepts input, and its outputs (a condition has `true` and `false`, labelled Yes and No, and an action has an optional `failure` output, labelled On failure);
- its default config and how to validate it;
- what data it adds to a run, so later steps can offer those fields as variables;
- which variable paths it reads, so references can be checked;
- how to convert its config to and from the export format;
- what it does in a simulated run.

Validation, the simulator, the variable picker and the exporter all go through the registry, so nothing outside it switches on the node kind. UI-only details live in small parallel maps under `src/features`: the icon and colours (`nodeAppearance`), the card summary and the inspector form (`nodeForms`). TypeScript checks that every map has an entry for every kind, so adding a node type means adding one definition and one entry per map.

## Validation is derived, never stored

`validateWorkflow` is a pure function from a workflow to a list of issues. The UI never stores its result. `useWorkflowValidation` reruns it 150 ms after the last change to anything validation depends on (steps, settings and connections, but not positions or selection, so dragging doesn't re-validate). Opening another workflow isn't an edit to wait out, so it's validated straight away. The result reaches the problems panel, the step cards, the status badge and the tab count through one React context. The inspector checks the selected step's settings itself for its inline errors, using the same rules from the registry. Simulating and exporting are blocked while there are errors.

Because the result is always recomputed from the workflow, it can't drift from what's on the canvas: at most it trails an edit by those 150 ms. Validating 500 steps takes about 3 ms (see [`TEST_RESULTS.md`](TEST_RESULTS.md)).

## Simulation: trace, then play

A run is computed in one go and played back afterwards:

1. `simulateWorkflow(workflow, mockEvent, startTime)` walks the workflow from the trigger and returns the full trace. For each step that's the input context, the resolved parameters, the output, the branch taken with the reason, and the logs. Actions return their mock responses; delays move a virtual clock instead of waiting. A failing action continues down its "On failure" path if it has one. Otherwise the run stops there; it also stops at the end of a path, or after 1,000 steps if the workflow loops.
2. The simulation slice stores the trace, a cursor and a speed. During playback the cursor advances every 800 ms at 1× speed.
3. The canvas, timeline and step inspector all derive what to show from the trace and the cursor.

This keeps the engine a pure, fast and fully testable function (a 100-step run takes under a millisecond). Pausing, stepping back, jumping to a step and replaying come for free, because they only move the cursor. The trade-off is that a run can't react to anything outside the mock data, which is fine for a design-time simulator that never calls real services.

## Test suite: derived like validation

A saved test case is a named mock event, plus the result its run should give: the step the run ends at, and whether it completes or fails there. "Expect this result" records a run's result, like a snapshot test.

`runTestCases` simulates every test case and compares the results; `measureCoverage` counts the paths the runs took. A path is a connected output of a step that has more than one, so a condition's Yes and No count, as do both ways on from an action with a failure path, but a step with a single way on doesn't. Both are pure domain functions.

`useTestOutcome` reruns them whenever validation produces a new result, so the tests follow each burst of edits without a debounce of their own, and run on the same workflow that was just checked. They don't run while there are errors. The results reach the Simulation tab and the canvas through one context, like validation. "Show untested paths" marks steps and paths on the canvas in the same way the version comparison marks changes; a comparison or a simulation takes over the canvas while it's shown.

## Versions and diffs

Saving a version stores a snapshot of the workflow in its domain shape, with an optional message. Each workflow keeps its latest 100 versions. `diffWorkflows` compares two snapshots: steps by id, connections by what they join rather than by their ids, and settings field by field. `describeChanges` turns the result into plain sentences. Restoring never deletes history: the restored snapshot becomes a new version, so a rollback can itself be undone.

## Undo history

The undo slice watches the workflow and records a snapshot in its domain shape once edits pause for 300 ms, or once a drag ends. A burst of typing or one drag is therefore a single step, and selecting nodes never is, because it doesn't change the snapshot. Undo and redo swap snapshots in place. The history lives in memory only, keeps 100 steps, and starts afresh when another workflow is loaded. Tidy up moves the steps through the same store action every frame of its glide, so the whole glide is one step too.

## Export format

The export format is defined once as a Zod schema in `src/domain/spec/specSchema.ts`. `npm run schema` generates the published JSON Schema from it, and a unit test fails if the two drift apart. `toSpec` converts a workflow to the format (each step lists its `next` steps, and design-time data such as mock responses is left out); `fromSpec` reads a file back. Importing an export and exporting again gives the same file. Version 1.1.0 added failure paths as an optional `onFailure` field on actions, and 1.0.0 files still import. The format is documented in [`WORKFLOW_SPEC.md`](WORKFLOW_SPEC.md).

Share links are separate from the export. They carry the whole workflow, test data included, compressed into the link's hash, so it never reaches a server. Opening one checks it with the same Zod schema as saved work.

## BPMN import

Importing a `.bpmn` file takes two steps. `readBpmnXml` in `src/features/export` uses the browser's `DOMParser` to read the first process, its sequence flows and its diagram shapes into plain objects. `fromBpmn` in `src/domain/bpmn` maps those to a workflow, so the mapping is tested without a DOM:

- start events become triggers (a message start listens for that event, a timer start runs on a schedule);
- tasks become actions: send tasks send an email, and every other task calls an API;
- an exclusive gateway that splits in two becomes a condition, with the default or unconditioned flow as No. A single comparison such as `${amount > 10000}` becomes a rule; anything else stays in the step's description for the user to rebuild;
- gateways that only merge paths are passed through, timer events become delays, and end events end the path.

Everything else, such as parallel gateways, subprocesses and boundary events, is left out and named in the import message. BPMN shapes are much smaller than FlowCanvas cards, so the diagram's positions are spread out to fit them, and steps without a shape are laid out as Tidy up would.

## Several workflows

Only the open workflow is in React Flow's shape. The workflows slice keeps the drafts of the others in their domain shape, most recently open first. Opening one moves the open draft to the front of that list and loads the chosen one with the same `loadWorkflow` as any other load, so a switch ends a simulation and clears the undo history, and the version comparison ends too. A blank workflow with no versions isn't kept when it's left, so the list doesn't fill up with empty canvases.

Versions and test cases were already kept by workflow id, so each workflow brings its own back. Samples and new workflows get a fresh id. An imported file or shared link keeps its id, so one that matches a workflow in the list is that workflow: it replaces that draft after asking, and keeps its versions.

## Saving and recovering

The store saves the workflow in its domain shape, not React Flow's, so saved data doesn't depend on a library's internals. On load the data is checked with Zod: anything that doesn't match starts afresh with a message instead of crashing, and is first copied to a key of its own so the next save can't destroy it. Data saved before version history existed is upgraded. The list of other workflows was added with a default of none, so data saved before it loads as a list of one. If a write fails, for example because storage is full, the app keeps working and says so once. Each panel has an error boundary, so a crash in one panel leaves the others usable.

## Key decisions

| Decision                                                          | Why                                                                                                                                                                                                                                                                   | Trade-off                                                                                                                                                                                     |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zustand rather than Redux                                         | The state is one document plus a few lists. Zustand gives typed slices, selectors and the `persist` middleware with very little code, and React Flow's own examples use it.                                                                                           | No built-in action log or time-travel debugging. Version history and the simulation trace cover the cases where that would matter.                                                            |
| A structured rule builder rather than expressions                 | Business users pick a field, an operator and a value, so every condition can be validated, explained in plain words ("trigger.total (15000) is greater than 10000 → Yes") and exported as data. Nothing is ever evaluated with `eval`, so there is nothing to inject. | Conditions can't express arbitrary logic: rules combine with all or any, but can't be nested. That covers the samples and typical approval and routing rules.                                 |
| A recursive depth-first search for loops                          | The recursive version of `findCycles` reads like the algorithm it implements and keeps the current path on the call stack.                                                                                                                                            | Recursion depth equals the longest path. That's fine for thousands of steps (1,000 is benchmarked), but a workflow with tens of thousands of steps in one chain would need an explicit stack. |
| React Flow's shape in the store, the domain shape everywhere else | React Flow edits nodes and edges directly, so the canvas stays fast and simple. `toWorkflow` is the single place that converts, so domain code never sees UI fields such as `selected`.                                                                               | Domain functions get a converted copy. That costs a little work on each validation run; it's measured as part of the validation timings.                                                      |
| Validation derived rather than stored                             | One source of truth: problems can't disagree with the canvas.                                                                                                                                                                                                         | It reruns after edits, so it has to stay fast. The 50 ms budget for 500 steps is checked by a unit test.                                                                                      |
| `localStorage` rather than a backend                              | No accounts, servers or network errors, and the app works offline.                                                                                                                                                                                                    | Work stays in one browser: versions and test cases don't sync between devices and are lost if the browser's data is cleared. Export files are the way to move or back up work.                |
| A test expects where a run ends, not the whole trace              | Business users can read and update an expectation like "completes at Archive invoice" in one click, and edits elsewhere in the workflow don't break it.                                                                                                               | Two runs that end at the same step by different paths both pass. Coverage is what shows which paths the tests take.                                                                           |
| Only the open workflow in React Flow's shape                      | Editing works exactly as it did with one workflow: the canvas, undo, validation and the test suite only ever see the open one, and opening another is an ordinary load.                                                                                               | All the workflows are saved together in one `localStorage` entry, so many large workflows with long histories can fill the browser's quota (about 5 MB). The app keeps working and says so.   |
| Zod for runtime schemas                                           | The same schemas check saved data, imported files and exports, and generate the published JSON Schema, with TypeScript types inferred from them.                                                                                                                      | The schemas are the contract, so changing them needs care and, for the export format, a new `specVersion`.                                                                                    |
