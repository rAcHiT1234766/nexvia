# FlowCanvas — Project Requirements

> **Visual Workflow & Business Process Designer with Validation, Versioning and Execution Simulation**

| Field | Value |
|---|---|
| Track | Frontend Development |
| Batch start | 16 November 2026 |
| Deadline | 16 February 2027 |
| Estimated effort | 14 working days |
| Core stack | TypeScript, React, React Flow, Zustand/Redux, JSON Schema, Jest, Playwright |
| Reference dataset | [Camunda BPMN examples](https://github.com/camunda/camunda-bpm-examples) |

---

## Table of Contents

1. [Project Summary](#1-project-summary)
2. [The Problem](#2-the-problem)
3. [Target Users](#3-target-users)
4. [Glossary](#4-glossary)
5. [Scope](#5-scope)
6. [Functional Requirements](#6-functional-requirements)
   - [FR-1 Visual Designer](#fr-1--visual-drag-and-drop-designer)
   - [FR-2 Property Inspector](#fr-2--property-inspector)
   - [FR-3 Real-time Validation](#fr-3--real-time-validation)
   - [FR-4 Version History](#fr-4--version-history-diff-and-rollback)
   - [FR-5 Execution Simulation](#fr-5--execution-simulation)
   - [FR-6 JSON Export](#fr-6--json-export)
7. [Non-Functional Requirements](#7-non-functional-requirements)
8. [Technology Requirements](#8-technology-requirements)
9. [Using the Camunda Dataset](#9-using-the-camunda-dataset)
10. [Submission Deliverables](#10-submission-deliverables)
11. [Evaluation Criteria](#11-evaluation-criteria)
12. [Assumptions and Open Questions](#12-assumptions-and-open-questions)
13. [Requirements Traceability Checklist](#13-requirements-traceability-checklist)

---

## 1. Project Summary

FlowCanvas is a **browser-based visual editor** where people design business workflows by dragging blocks onto a canvas and connecting them. It is a "flowchart that can be checked and tested", in the same family as Zapier, n8n and the Camunda Modeler.

The app must let a user:

1. **Design** a workflow visually with four kinds of blocks: Triggers, Conditions, Actions and Delays.
2. **Configure** each block through a side panel (API URLs, parameters, branching rules, wait times).
3. **Validate** the workflow continuously and point out logical mistakes as they happen.
4. **Version** the workflow, compare any two versions, and roll back.
5. **Simulate** a run with a mock event, watching it move through the flow step by step and inspecting the data at every step.
6. **Export** the finished workflow as a standard JSON specification that a backend workflow engine could run.

> **Important:** this is a frontend-only project. Nothing is really executed. API calls, emails and delays are simulated inside the browser.

---

## 2. The Problem

Business processes such as order approval, employee onboarding or invoice handling are usually written up in documents, slides or emails. These descriptions:

- are **ambiguous**: "if the order is big, send it to a manager" doesn't say what counts as big.
- **can't be checked**: nobody notices the missing "else" branch or the step that loops forever.
- **can't be tested**: mistakes only show up once the process is live.
- **drift over time**: no one knows which version is current or what changed.

**FlowCanvas fixes this** by turning the process into a structured, visual and machine-checkable model that can be validated, tested with fake data, version-controlled and handed to engineers as a precise JSON spec.

---

## 3. Target Users

| Persona | Needs |
|---|---|
| **Business analyst / operations manager** (primary) | Draw processes without code, get clear error messages, and test "what happens if…" scenarios. |
| **Developer / integration engineer** (secondary) | A clean, documented, schema-validated JSON definition to feed a backend orchestrator. |
| **Reviewer / approver** | See what changed between versions before a process goes live. |

Design decisions should favour the **primary persona**: plain language, forms instead of code, and visual feedback.

---

## 4. Glossary

| Term | Meaning |
|---|---|
| **Workflow** | A directed graph of nodes and edges that describes a process. |
| **Node** | A single block or step on the canvas. |
| **Edge** | A connection (arrow) from one node's output to another node's input. |
| **Handle** | A connection point on a node. Condition nodes have two output handles, `true` and `false`. |
| **Trigger** | The node that starts a workflow, e.g. "Order created" or "Every Monday 9am". |
| **Condition** | A branching node that evaluates rules and continues on the `true` or `false` path. |
| **Action** | A node that does work, e.g. an HTTP request, an email or a record update. |
| **Delay** | A node that waits for a duration or until a date. |
| **Context** | The data available while a workflow runs: the trigger payload plus every earlier step's output. |
| **Template variable** | A reference such as `{{trigger.order.total}}` that is resolved from the context at run time. |
| **Version** | An immutable, saved snapshot of a workflow. |
| **Draft** | The current, editable, unsaved state of the workflow. |
| **Simulation / run** | A fake execution of the workflow against a mock event. |
| **Trace** | The ordered list of steps a simulation produced. |
| **Orchestrator** | A backend engine (Camunda, Temporal, a custom service) that would run the exported JSON. |

---

## 5. Scope

### In scope (must build)

- Single-page web app built with React and TypeScript.
- A canvas with the four node types, plus connections, selection, deletion, zoom, pan and minimap.
- A property inspector with per-node-type forms.
- Live validation with a problems list and markers on the nodes.
- Version history with JSON diff, a visual diff and rollback.
- A simulation engine with animation, playback controls and state inspection.
- JSON export (and, recommended, import) validated against a published JSON Schema.
- Local persistence in the browser, so work survives a page refresh.
- Unit tests (Jest) and end-to-end tests (Playwright).
- Documentation: README, architecture diagram, JSON spec documentation and test results.

### Out of scope (do not build)

- A real backend, database or authentication.
- Real API calls, real emails, or real waiting.
- Real-time multi-user collaboration.
- Full BPMN 2.0 compliance (BPMN import is only a stretch goal).

### Stretch goals (only after everything in scope works)

- Undo/redo.
- Auto-layout of the graph.
- BPMN import of a subset of the Camunda example files.
- Error branches ("on failure" paths) for actions.
- Parallel branches (fan-out and join).
- Workflow templates gallery, keyboard shortcuts, dark mode.

---

## 6. Functional Requirements

Each requirement has an ID. "Must" means required and "Should" means strongly recommended. Acceptance criteria (AC) are what a reviewer will check.

### FR-1 — Visual Drag-and-Drop Designer

> *Brief: "Develop a visual drag-and-drop workflow designer using React Flow with custom node types (Triggers, Conditions, Actions, Delays)."*

| ID | Requirement | Priority |
|---|---|---|
| FR-1.1 | A **node palette** (sidebar) lists the four node types with an icon, name and short description. | Must |
| FR-1.2 | Users can **drag** a node from the palette onto the canvas, where it is created at the drop position. | Must |
| FR-1.3 | Users can also **click** a palette item to add a node at the centre of the view (accessibility and testability). | Should |
| FR-1.4 | Each node type has a **custom visual design**: distinct colour, icon, title and a one-line summary of its configuration (e.g. "POST /api/orders" or "Wait 2 days"). | Must |
| FR-1.5 | **Handles:** Trigger has only an output. Condition has one input and two labelled outputs (`Yes`/`No`). Action and Delay have one input and one output. | Must |
| FR-1.6 | Users can **connect** nodes by dragging from an output handle to an input handle. | Must |
| FR-1.7 | **Invalid connections are blocked while drawing**: no self-connections, no edges into a Trigger, no duplicate edges. | Must |
| FR-1.8 | Users can **select, move, multi-select, delete** (Delete/Backspace) and **duplicate** nodes, and **delete** edges. | Must (duplicate: Should) |
| FR-1.9 | The canvas supports **zoom, pan, fit-to-view** and a **minimap**. | Must |
| FR-1.10 | Nodes show their **validation state** (e.g. red border plus error count) and **simulation state** (active, completed, failed, skipped). | Must |
| FR-1.11 | The workflow has an editable **name** and optional **description**. | Must |
| FR-1.12 | Work is **auto-saved** locally and restored on refresh. | Must |
| FR-1.13 | At least **two sample workflows** (inspired by the Camunda examples) can be loaded with one click. | Should |

**Acceptance criteria**
- AC-1a: A user can build "Trigger → Condition → (Yes) Action / (No) Delay → Action" in under one minute without reading docs.
- AC-1b: Refreshing the page restores the exact graph (nodes, positions, edges, configuration).
- AC-1c: Trying to connect a node to itself or into a Trigger does nothing (or shows a hint).

### FR-2 — Property Inspector

> *Brief: "Build an interactive property inspector allowing users to configure node attributes, API parameters, and conditional branching logic."*

| ID | Requirement | Priority |
|---|---|---|
| FR-2.1 | Selecting a node opens an **inspector panel** with a form specific to that node type. With nothing selected, it shows the workflow settings. | Must |
| FR-2.2 | Every node has an editable **name** and optional **description**. | Must |
| FR-2.3 | **Trigger config:** trigger type (`manual`, `webhook`, `schedule`, `event`), event name or cron expression as relevant, and a **sample payload** (JSON) that documents the incoming data and serves as the default mock event. | Must |
| FR-2.4 | **Condition config:** a rule builder with *match all / match any*, and rules of the form `field · operator · value`. Operators: equals, not equals, greater than, greater or equal, less than, less or equal, contains, is empty, is not empty. | Must |
| FR-2.5 | **Action config:** action type (`http_request`, `send_email`, `update_record`). HTTP has a method, URL, headers (key/value list), query params and body. Email has to, subject and body. Every action also has a **mock response** used by the simulator (status code plus JSON body). | Must |
| FR-2.6 | **Delay config:** a duration (amount plus unit: minutes, hours, days) or "until" a date-time. | Must |
| FR-2.7 | Text fields that accept data support **template variables** (`{{trigger.customer.email}}`), with a **variable picker** that lists only data available at that node (trigger fields plus outputs of upstream nodes). | Must |
| FR-2.8 | Fields show **inline validation messages** (required, invalid URL, invalid JSON, number out of range). | Must |
| FR-2.9 | Changes apply **immediately** to the canvas (node summary updates live). | Must |
| FR-2.10 | The inspector is fully **keyboard accessible** and has proper labels. | Should |

**Acceptance criteria**
- AC-2a: Changing a condition rule updates the node's summary on the canvas immediately.
- AC-2b: Entering invalid JSON in a payload or body shows an error and marks the node invalid.
- AC-2c: The variable picker on an action after a condition shows the trigger's fields but not outputs of nodes downstream of it.

### FR-3 — Real-time Validation

> *Brief: "Implement real-time workflow validation catching circular dependencies, disconnected nodes, and incomplete parameter mappings."*

Validation runs automatically whenever the graph or a configuration changes (debounced), without the user pressing a button.

| ID | Rule | Severity |
|---|---|---|
| FR-3.1 | Workflow has **no Trigger**. | Error |
| FR-3.2 | Workflow has **more than one Trigger**. | Error |
| FR-3.3 | **Circular dependency**: a cycle exists. Every node and edge in the cycle is highlighted. | Error |
| FR-3.4 | **Disconnected node**: a node with no connections at all. | Error |
| FR-3.5 | **Unreachable node**: a node that can't be reached from the Trigger. | Error |
| FR-3.6 | **Condition branch missing**: a Condition with its `Yes` or `No` output unconnected. | Warning |
| FR-3.7 | **Multiple outgoing edges** from a non-Condition node (parallel paths are out of scope). | Error |
| FR-3.8 | **Incomplete configuration**: required fields missing or invalid (URL, recipient, rule field, delay amount). | Error |
| FR-3.9 | **Unknown variable reference**: a template refers to a node or field that doesn't exist. | Error |
| FR-3.10 | **Reference not upstream**: a template refers to a node that doesn't run before this node. | Error |
| FR-3.11 | **Trigger field not in sample payload**: e.g. `{{trigger.order.totl}}`, a likely typo. | Warning |
| FR-3.12 | Workflow is **empty** or has only a trigger. | Info/Warning |

| ID | UX Requirement | Priority |
|---|---|---|
| FR-3.13 | A **Problems panel** lists every issue with severity, message and affected node. Clicking an issue selects and centres that node. | Must |
| FR-3.14 | Nodes and edges with issues are **visually marked** on the canvas. | Must |
| FR-3.15 | A **status badge** in the top bar shows "Valid" or "N errors, M warnings". | Must |
| FR-3.16 | **Errors block** simulation and export (with an explanation). Warnings don't. | Must |
| FR-3.17 | Messages are written in **plain language** and say how to fix the problem, e.g. "'Check stock' can't be reached from the trigger. Connect it to an earlier step or delete it." | Must |

**Acceptance criteria**
- AC-3a: Creating A → B → C → A immediately shows a cycle error naming the three nodes.
- AC-3b: Dropping a new unconnected node shows a disconnected-node error for it.
- AC-3c: Deleting the node that a later template references shows an unknown-reference error on the later node.
- AC-3d: Validating a 500-node workflow takes under 50 ms (measured and reported).

### FR-4 — Version History, Diff and Rollback

> *Brief: "Support workflow version history with visual JSON diffing and rollback capabilities."*

| ID | Requirement | Priority |
|---|---|---|
| FR-4.1 | **Save version** creates an immutable snapshot with an auto-incrementing number, timestamp and optional message ("Added manager approval"). | Must |
| FR-4.2 | Saving is disabled (or warns) when nothing has changed since the last version. | Should |
| FR-4.3 | A **History panel** lists versions newest-first and marks which one is current and whether the draft has unsaved changes. | Must |
| FR-4.4 | Users can **compare** any two versions, or a version against the current draft. | Must |
| FR-4.5 | **JSON diff view**: side-by-side or inline, with additions, deletions and modifications highlighted. | Must |
| FR-4.6 | **Visual / summary diff**: lists added, removed and changed nodes and edges in plain language, and optionally highlights them on the canvas. | Must (canvas highlight: Should) |
| FR-4.7 | **Rollback** restores a chosen version into the draft. It is **non-destructive**: history is kept and the restored state is recorded as a new version ("Rolled back to v3"). | Must |
| FR-4.8 | Rollback asks for confirmation if the draft has unsaved changes. | Must |
| FR-4.9 | Versions persist across page refreshes. | Must |

**Acceptance criteria**
- AC-4a: After saving v1, changing a condition value, and saving v2, the diff shows exactly that one changed field.
- AC-4b: Rolling back to v1 restores the canvas exactly and creates v3. v2 is still visible in history.

### FR-5 — Execution Simulation

> *Brief: "Build an execution simulation engine animating the flow of mock events through nodes with step-by-step state inspection."*

| ID | Requirement | Priority |
|---|---|---|
| FR-5.1 | A **Simulate** panel lets the user edit a **mock event** (JSON), pre-filled from the trigger's sample payload. | Must |
| FR-5.2 | Simulation is only allowed when there are **no validation errors**. | Must |
| FR-5.3 | The engine **walks the graph** from the Trigger. It evaluates conditions against the context, resolves template variables, uses each action's **mock response** as its output, and advances a **virtual clock** for delays (no real waiting). | Must |
| FR-5.4 | **Animation**: the active node is highlighted, traversed edges animate, visited nodes show "completed", and nodes on branches not taken show "skipped". | Must |
| FR-5.5 | **Playback controls**: Run, Pause, Step forward, Step back, Reset, and speed (0.5×, 1×, 2×, 4×). | Must (step back: Should) |
| FR-5.6 | **Timeline**: an ordered list of steps (node name, status, simulated time). Clicking a step jumps to it. | Must |
| FR-5.7 | **State inspection** for the selected step: input context, resolved parameters (e.g. the final URL after variables are filled in), output, chosen branch with the reason ("order.total (15000) > 10000 → Yes"), and logs. | Must |
| FR-5.8 | **Failure simulation**: if an action's mock response is an error status (4xx/5xx), the run stops with status "failed" and the failure is shown clearly. | Must |
| FR-5.9 | A **safety limit** on steps (e.g. 1,000) prevents infinite loops even if validation were bypassed. | Must |
| FR-5.10 | **Editing is locked** while a simulation is shown, and exiting the simulation restores normal editing. | Must |
| FR-5.11 | Users can **save mock events** as named test cases and re-run them. | Should |

**Acceptance criteria**
- AC-5a: With `{ "order": { "total": 15000 } }` the run takes the `Yes` branch. With `5000` it takes `No`. Both are visible in the animation and the timeline.
- AC-5b: Stepping through shows the context growing step by step.
- AC-5c: Setting an action's mock status to 500 makes the run stop at that node with a "failed" state.

### FR-6 — JSON Export

> *Brief: "Export workflow definitions as standardized JSON specifications ready for backend orchestrator consumption."*

| ID | Requirement | Priority |
|---|---|---|
| FR-6.1 | **Export** downloads a `.json` file following a documented, versioned spec format (`specVersion: "1.0.0"`). | Must |
| FR-6.2 | The spec is **orchestrator-friendly**: an explicit entry node, nodes with typed config, and explicit transitions (including condition branches). It doesn't depend on UI details. Layout data is kept in a separate optional section. | Must |
| FR-6.3 | A **JSON Schema** for the spec is published in the repo (e.g. `schema/workflow-spec.v1.json`) and documented. | Must |
| FR-6.4 | The export is **validated against the schema** before download. Export is blocked when the workflow has validation errors. | Must |
| FR-6.5 | A **preview** shows the JSON before download, with a copy-to-clipboard button. | Should |
| FR-6.6 | **Import** of a spec file recreates the workflow (round-trip: export → import → export gives identical output). | Should |
| FR-6.7 | The spec is **deterministic**: nodes are in a stable order with no random noise, so exports diff cleanly in git. | Should |

**Acceptance criteria**
- AC-6a: An exported file validates against the published JSON Schema with an independent validator (Ajv) in a test.
- AC-6b: The round-trip test passes.

---

## 7. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Code quality** | Strict TypeScript (`strict: true`, no `any`). ESLint and Prettier. Small focused modules. Business logic (validation, simulation, diff, export) written as **pure functions independent of React**. |
| **Maintainability** | Adding a new node type should mean adding roughly one definition file plus one form, without editing many places. |
| **Performance** | Smooth interaction with 200+ nodes. Validation of 500 nodes in under 50 ms. Simulation of a 100-step run in under 20 ms (excluding animation). |
| **Reliability** | No crash on malformed imports or corrupted local storage. Show a message and recover. |
| **Usability** | Plain-language messages, visible feedback for every action, confirmation before destructive actions. |
| **Accessibility** | Keyboard-usable palette and inspector, labelled inputs, sufficient colour contrast. Colour is never the only signal (use icons and text too). |
| **Browser support** | Latest Chrome, Edge and Firefox on desktop. Mobile is not required. |
| **Testing** | Unit tests for all domain logic (target 80%+ coverage there). E2E tests for the main user journeys. |
| **Version control** | Clean, small, meaningful commits with a consistent message convention. |
| **Documentation** | Anyone can clone, install and run the app in under 5 minutes by following the README. |

---

## 8. Technology Requirements

| Area | Required by brief | Recommended choice |
|---|---|---|
| Language | TypeScript | TypeScript (strict) |
| UI | React | React + Vite |
| Canvas | React Flow or custom SVG | **React Flow** (`@xyflow/react`) |
| State | Zustand or Redux | **Zustand** (less boilerplate) |
| Schemas | JSON Schema | Zod for runtime validation and types, generating the published JSON Schema; Ajv to verify it |
| Unit tests | Jest | Jest + React Testing Library |
| E2E tests | Playwright | Playwright |
| Extras | — | Tailwind CSS, `jsondiffpatch`, `nanoid`, `lucide-react` |

---

## 9. Using the Camunda Dataset

The brief links the **Camunda BPMN examples repository**, a collection of example projects that include `.bpmn` process models such as invoice approval. Its purpose here:

1. **Realistic test cases.** Recreate two or three of those processes in FlowCanvas to show it handles real business logic.
2. **Sample templates.** Ship them as one-click sample workflows.
3. **Mapping exercise (documentation).** Show how BPMN concepts map to FlowCanvas nodes:

| BPMN element | FlowCanvas equivalent |
|---|---|
| Start event (message/timer) | Trigger (`event` / `schedule`) |
| Exclusive gateway | Condition |
| Service task / send task / user task | Action |
| Intermediate timer event | Delay |
| End event | A node with no outgoing edge (terminal) |
| Parallel gateway | Not supported (stretch goal) |

4. **Stretch:** a BPMN importer that converts that subset of elements.

---

## 10. Submission Deliverables

| # | Deliverable | What "done" looks like |
|---|---|---|
| 1 | **Working demo** | Deployed URL (Vercel or Netlify) **and/or** a 3–5 minute screen recording covering all six features. |
| 2 | **GitHub repository** | Clean commit history, a clear README (overview, features, screenshots, setup, scripts, project structure, testing, limitations). |
| 3 | **Architecture diagram and docs** | `docs/ARCHITECTURE.md` with a diagram (Mermaid) of modules and data flow, plus `docs/WORKFLOW_SPEC.md` documenting the JSON format and schema. |
| 4 | **Test results and numbers** | `docs/TEST_RESULTS.md` with unit and E2E results, coverage summary and performance measurements (validation time, simulation time, canvas behaviour at N nodes). |
| 5 | **10-minute presentation** | Problem → design → live demo → challenges → results → next steps. |
| 6 | **Individual reflection** | What you learned, what you personally owned, what you'd do differently. |

---

## 11. Evaluation Criteria

The brief doesn't publish a rubric. Based on the deliverables, expect evaluation on:

- **Completeness**: all six milestones working end-to-end.
- **Correctness**: validation catches what it claims to, and simulation follows the right branches.
- **Code quality**: structure, typing, readability, separation of logic from UI.
- **UX**: whether a non-technical user can use it.
- **Testing**: meaningful tests with reported results.
- **Documentation**: README, architecture and spec docs.
- **Engineering process**: commit history, incremental progress.
- **Communication**: presentation clarity and an honest reflection.

---

## 12. Assumptions and Open Questions

| # | Assumption / question | Default decision |
|---|---|---|
| 1 | Is a backend needed? | No. Everything runs in the browser with `localStorage`. |
| 2 | Multiple workflows or one? | Support several saved workflows in a simple list. One is acceptable for an MVP. |
| 3 | Parallel branches? | Not supported. One outgoing path per non-condition node. |
| 4 | How are conditions written? | A structured rule builder, not free-form code. This is safer and friendlier for business users. |
| 5 | What do actions output in simulation? | Their configured mock response. |
| 6 | Starter template / official docs mentioned in the brief | If your programme provides them, **follow them over this document** where they differ. |

---

## 13. Requirements Traceability Checklist

Use this as your final self-review before submission.

- [ ] FR-1 Designer: palette, drag/click to add, four custom nodes, handles, connection rules, delete/duplicate, minimap, auto-save, samples
- [ ] FR-2 Inspector: forms for all four types, rule builder, HTTP params, mock responses, variable picker, inline errors
- [ ] FR-3 Validation: all rules FR-3.1 to FR-3.12, problems panel, node markers, status badge, errors block sim/export
- [ ] FR-4 Versioning: save with message, history list, JSON diff, summary/visual diff, non-destructive rollback, persisted
- [ ] FR-5 Simulation: mock event editor, animation, playback controls, timeline, state inspector, failures, step limit
- [ ] FR-6 Export: documented spec, published JSON Schema, validated export, preview, import, round-trip
- [ ] Tests: Jest (domain logic) and Playwright (journeys), results documented
- [ ] Performance numbers measured and documented
- [ ] README, ARCHITECTURE.md (with diagram), WORKFLOW_SPEC.md, TEST_RESULTS.md
- [ ] Deployed demo and/or screen recording
- [ ] Presentation and individual reflection
