# FlowCanvas — Implementation Guide

> How to build FlowCanvas from an empty folder to a tested, documented, deployed project.
> Read `PROJECT_REQUIREMENTS.md` first. This guide refers to its requirement IDs (FR-x.y).

---

## Table of Contents

1. [Guiding Principles](#1-guiding-principles)
2. [Tech Stack and Libraries](#2-tech-stack-and-libraries)
3. [Architecture Overview](#3-architecture-overview)
4. [Folder Structure](#4-folder-structure)
5. [Core Data Model](#5-core-data-model)
6. [The Node Definition Registry](#6-the-node-definition-registry)
7. [State Management (Zustand)](#7-state-management-zustand)
8. [Phase-by-Phase Build Plan](#8-phase-by-phase-build-plan)
   - [Phase 0 — Project Setup](#phase-0--project-setup)
   - [Phase 1 — Canvas and Custom Nodes](#phase-1--canvas-and-custom-nodes-fr-1)
   - [Phase 2 — Property Inspector](#phase-2--property-inspector-fr-2)
   - [Phase 3 — Validation Engine](#phase-3--validation-engine-fr-3)
   - [Phase 4 — Export, Import and JSON Schema](#phase-4--export-import-and-json-schema-fr-6)
   - [Phase 5 — Version History](#phase-5--version-history-fr-4)
   - [Phase 6 — Simulation Engine](#phase-6--simulation-engine-fr-5)
   - [Phase 7 — UI Polish and Design System](#phase-7--ui-polish-and-design-system)
   - [Phase 8 — Testing and Performance](#phase-8--testing-and-performance)
   - [Phase 9 — Docs, Deployment and Demo](#phase-9--docs-deployment-and-demo)
   - [Phase 10 — Editor Power Features](#phase-10--editor-power-features)
   - [Phase 11 — Test Workflows Like Code](#phase-11--test-workflows-like-code)
   - [Phase 12 — Several Workflows](#phase-12--several-workflows)
   - [Phase 13 — Final Audit](#phase-13--final-audit)
9. [UI Layout and Design](#9-ui-layout-and-design)
10. [Code Quality Standards](#10-code-quality-standards)
11. [Git Workflow and Commit Rules](#11-git-workflow-and-commit-rules)
12. [Working with Claude Code](#12-working-with-claude-code)
13. [16-Day Schedule](#13-16-day-schedule)
14. [Risks and Mitigations](#14-risks-and-mitigations)
15. [Presentation and Reflection Tips](#15-presentation-and-reflection-tips)

---

## 1. Guiding Principles

These five rules shape every decision in this guide.

1. **Domain logic is pure TypeScript and knows nothing about React.**
   Validation, simulation, diffing and export are plain functions: data in, data out. They're easy to test, fast, and reusable.
2. **One source of truth.** The Zustand store holds the workflow. Everything else (validation results, the export JSON, the canvas highlighting) is derived from it.
3. **Adding a node type touches one place.** A central *node definition registry* describes each type: its schema, defaults, handles and simulation behaviour.
4. **Simple beats clever.** Use the simplest algorithm that's correct, and write complex code only where the problem is genuinely complex (cycle detection, the simulation loop).
5. **Build vertically, commit often.** Each phase ends with something working, tested and committed.

---

## 2. Tech Stack and Libraries

| Purpose | Library | Why |
|---|---|---|
| Build tool | **Vite** (`react-ts` template) | Fast dev server, zero config |
| UI | **React 18/19 + TypeScript (strict)** | Required |
| Canvas | **`@xyflow/react`** (React Flow v12) | Required. Gives custom nodes, handles, minimap and controls. |
| State | **Zustand** (+ `persist` middleware) | Minimal boilerplate. Works well with React Flow (its docs use it). |
| Schemas / runtime validation | **Zod v4** | Defines node configs once, infers TS types, and generates JSON Schema with `z.toJSONSchema()` |
| Schema verification | **Ajv** (dev/test only) | Independently checks that exports match the published schema |
| JSON diff | **`jsondiffpatch`** | Mature JSON diff with an HTML formatter |
| IDs | **`nanoid`** | Short unique IDs |
| Styling | **Tailwind CSS** | Fast and consistent without big CSS files |
| Icons | **`lucide-react`** | Clean icon set |
| Class names | **`clsx`** | Conditional classes |
| Unit tests | **Jest** + **ts-jest** (or `@swc/jest`) + **React Testing Library** + `jsdom` | Required by the brief |
| E2E tests | **Playwright** | Required by the brief |
| Lint / format | **ESLint** (typescript-eslint, react-hooks) + **Prettier** | Code quality |

**Deliberately not used:** a form library (forms are small and controlled by the store), a heavy JSON-Schema form generator (hard to style, and generic forms suit business users poorly), Redux (more boilerplate than needed), and expression-evaluation libraries (conditions use a structured rule builder instead, so nothing like `eval` is needed).

> Library APIs change. Always check the **current docs** of `@xyflow/react`, Zustand and Zod before writing code against them.

---

## 3. Architecture Overview

```mermaid
flowchart LR
  subgraph UI["UI layer (React)"]
    Palette[Node Palette]
    Canvas[Canvas<br/>React Flow]
    Inspector[Property Inspector]
    Problems[Problems Panel]
    History[History Panel]
    Sim[Simulation Panel]
    Export[Export / Import Dialog]
  end

  subgraph State["State layer (Zustand)"]
    WS[workflow slice<br/>nodes, edges, meta]
    SS[selection slice]
    VS[versions slice]
    SimS[simulation slice<br/>run + cursor]
  end

  subgraph Domain["Domain layer (pure TS, no React)"]
    Reg[Node definition registry]
    Graph[Graph utils]
    Val[validateWorkflow]
    Engine[simulateWorkflow]
    Diff[diffWorkflows]
    Spec[toSpec / fromSpec]
  end

  Storage[(localStorage)]

  Palette --> WS
  Canvas <--> WS
  Inspector --> WS
  WS --> Val --> Problems
  Val --> Canvas
  History <--> VS
  VS --> Diff
  Sim --> Engine --> SimS --> Canvas
  Export --> Spec
  WS <--> Storage
  VS <--> Storage
  Val & Engine & Spec --> Reg
  Val & Engine --> Graph
```

**Data flow in one sentence:** UI events update the store → the store is persisted → domain functions derive validation, simulation traces, diffs and exports from store data → the UI renders those results.

---

## 4. Folder Structure

Organised **by feature**, with a shared domain core.

```
flowcanvas/
├── docs/
│   ├── PROJECT_REQUIREMENTS.md
│   ├── IMPLEMENTATION_GUIDE.md
│   ├── ARCHITECTURE.md
│   ├── WORKFLOW_SPEC.md
│   └── TEST_RESULTS.md
├── schema/
│   └── workflow-spec.v1.json          # generated, committed
├── scripts/
│   └── generate-schema.ts
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx                    # layout shell
│   │   └── TopBar.tsx
│   ├── domain/                        # pure TS, no React imports
│   │   ├── types.ts                   # Workflow, WorkflowNode, WorkflowEdge
│   │   ├── nodes/
│   │   │   ├── registry.ts            # nodeDefinitions map
│   │   │   ├── trigger.ts
│   │   │   ├── condition.ts
│   │   │   ├── action.ts
│   │   │   └── delay.ts
│   │   ├── graph.ts                   # adjacency, reachability, cycles
│   │   ├── templates.ts               # {{variable}} parsing and resolving
│   │   ├── paths.ts                   # getValueAtPath, listPaths
│   │   ├── validation/
│   │   │   ├── validateWorkflow.ts
│   │   │   ├── issues.ts              # Issue type + codes
│   │   │   └── rules/                 # one small file per rule group
│   │   ├── simulation/
│   │   │   ├── simulateWorkflow.ts
│   │   │   └── evaluateCondition.ts
│   │   ├── versioning/
│   │   │   └── diffWorkflows.ts
│   │   └── spec/
│   │       ├── specSchema.ts          # Zod schema for the export format
│   │       ├── toSpec.ts
│   │       └── fromSpec.ts
│   ├── store/
│   │   ├── useWorkflowStore.ts        # combines slices + persist
│   │   ├── workflowSlice.ts
│   │   ├── versionsSlice.ts
│   │   ├── simulationSlice.ts
│   │   └── selectors.ts
│   ├── features/
│   │   ├── canvas/
│   │   │   ├── WorkflowCanvas.tsx
│   │   │   ├── NodePalette.tsx
│   │   │   ├── nodeAppearance.ts      # icon, colour, summary per type (UI side)
│   │   │   ├── nodes/BaseNode.tsx     # shared shell, plus one small file per type
│   │   │   └── edges/SimulationEdge.tsx
│   │   ├── inspector/
│   │   │   ├── Inspector.tsx
│   │   │   ├── forms/                 # TriggerForm, ConditionForm, ActionForm, DelayForm
│   │   │   └── fields/                # TextField, SelectField, KeyValueList, JsonField, TemplateField
│   │   ├── validation/
│   │   │   ├── ProblemsPanel.tsx
│   │   │   └── useValidation.ts
│   │   ├── history/
│   │   │   ├── HistoryPanel.tsx
│   │   │   └── DiffView.tsx
│   │   ├── simulation/
│   │   │   ├── SimulationPanel.tsx
│   │   │   ├── StepInspector.tsx
│   │   │   └── useSimulationPlayer.ts
│   │   └── export/
│   │       └── ExportDialog.tsx
│   ├── components/                    # generic UI: Button, Panel, Tabs, Dialog, Badge, JsonTree
│   ├── samples/                       # sample workflows (Camunda-inspired)
│   └── lib/                           # tiny helpers: ids, download, storage guard
├── tests/
│   └── e2e/                           # Playwright specs
├── jest.config.ts
├── playwright.config.ts
└── README.md
```

**Rule of thumb:** `domain/` never imports from `store/`, `features/` or React. `features/` may import from anywhere below it.

---

## 5. Core Data Model

### 5.1 Domain types (`src/domain/types.ts`)

```ts
export type NodeKind = 'trigger' | 'condition' | 'action' | 'delay';

export interface Position {
  x: number;
  y: number;
}

export interface WorkflowNode<TConfig = unknown> {
  id: string;
  kind: NodeKind;
  name: string;
  description?: string;
  config: TConfig;
  position: Position;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  // Only condition nodes use handles ('true' / 'false'); everything else has one output.
  sourceHandle?: string | null;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}
```

React Flow has its own `Node`/`Edge` shapes. **The store keeps React Flow nodes** (so `applyNodeChanges` works out of the box), and a single mapper `toWorkflow(nodes, edges, meta)` converts them into the domain `Workflow`. That mapper is the boundary between UI and domain, and it feeds validation, simulation, versioning and export.

### 5.2 Node configs

```ts
// Trigger
type TriggerType = 'manual' | 'webhook' | 'schedule' | 'event';
interface TriggerConfig {
  triggerType: TriggerType;
  eventName?: string;      // for 'event' / 'webhook'
  cron?: string;           // for 'schedule'
  samplePayload: string;   // JSON text, so invalid JSON can be shown as an error
}

// Condition
type ConditionOperator =
  | 'equals' | 'not_equals'
  | 'greater_than' | 'greater_or_equal'
  | 'less_than' | 'less_or_equal'
  | 'contains' | 'is_empty' | 'is_not_empty';

interface ConditionRule {
  id: string;
  field: string;           // e.g. "trigger.order.total"
  operator: ConditionOperator;
  value?: string;          // parsed at evaluation time (number/boolean/string)
}

interface ConditionConfig {
  match: 'all' | 'any';
  rules: ConditionRule[];
}

// Action
type ActionType = 'http_request' | 'send_email' | 'update_record';
interface ActionConfig {
  actionType: ActionType;
  http?: {
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    url: string;
    headers: { key: string; value: string }[];
    query: { key: string; value: string }[];
    body: string;
  };
  email?: { to: string; subject: string; body: string };
  record?: { entity: string; recordId: string; fields: { key: string; value: string }[] };
  mockResponse: { status: number; body: string }; // used by the simulator
}

// Delay
interface DelayConfig {
  mode: 'duration' | 'until';
  amount?: number;
  unit?: 'minutes' | 'hours' | 'days';
  until?: string; // ISO date-time
}
```

Each config gets a **Zod schema** in its node definition file. The TS type is inferred with `z.infer` so the two never drift apart.

### 5.3 Run-time context and template variables

While a workflow runs, data accumulates in a **context**:

```ts
interface RunContext {
  trigger: unknown;                    // the mock event
  steps: Record<string, unknown>;      // nodeId -> that node's output
}
```

Templates reference it with dot paths:

- `{{trigger.customer.email}}`
- `{{steps.<nodeId>.body.invoiceId}}`

The inspector's **variable picker** inserts these for the user (showing friendly node names), so nobody has to type node IDs.

### 5.4 Export spec format (v1)

```json
{
  "specVersion": "1.0.0",
  "id": "wf_k3n9x2",
  "name": "Invoice approval",
  "description": "Routes large invoices to a manager.",
  "version": 4,
  "exportedAt": "2026-11-21T10:15:00.000Z",
  "entryNodeId": "n_trigger",
  "nodes": [
    {
      "id": "n_trigger",
      "type": "trigger",
      "name": "Invoice received",
      "config": { "triggerType": "event", "eventName": "invoice.created" },
      "next": "n_check"
    },
    {
      "id": "n_check",
      "type": "condition",
      "name": "Amount over 10k?",
      "config": {
        "match": "all",
        "rules": [{ "field": "trigger.invoice.amount", "operator": "greater_than", "value": 10000 }]
      },
      "next": { "true": "n_manager", "false": "n_pay" }
    },
    {
      "id": "n_manager",
      "type": "action",
      "name": "Ask manager to approve",
      "config": { "actionType": "send_email", "email": { "to": "{{trigger.invoice.managerEmail}}", "subject": "Approve invoice", "body": "..." } },
      "next": null
    }
  ],
  "layout": { "n_trigger": { "x": 0, "y": 0 }, "n_check": { "x": 260, "y": 0 } }
}
```

Design notes:
- `next` is a string (single path), an object (condition branches) or `null` (end). An orchestrator can walk it without ever looking at edges.
- `mockResponse` and `samplePayload` are **left out** of `config` in the export, because they're design-time only.
- `layout` is optional and separate, so backends can ignore it while import can still restore positions.
- Nodes are sorted in a stable order (by graph order from the entry node, then by ID) so exports diff cleanly.

---

## 6. The Node Definition Registry

This is the most important pattern in the codebase. Each node type is described **once**:

```ts
// src/domain/nodes/registry.ts
export interface NodeDefinition<TConfig> {
  kind: NodeKind;
  label: string;
  configSchema: z.ZodType<TConfig>;
  createDefaultConfig: () => TConfig;
  outputHandles: readonly string[];               // ['out'] or ['true', 'false']
  acceptsInput: boolean;                          // false for trigger
  collectTemplates: (config: TConfig) => string[]; // strings that may contain {{...}}
  simulate: (input: SimulateInput<TConfig>) => SimulateResult;
}

// Keyed by kind, so TypeScript complains if a node type is missing.
export const nodeDefinitions: { [K in NodeKind]: NodeDefinition<ConfigByKind[K]> } = {
  trigger: triggerDefinition,
  condition: conditionDefinition,
  action: actionDefinition,
  delay: delayDefinition,
};
```

`ConfigByKind` is a simple type map (`{ trigger: TriggerConfig; condition: ConditionConfig; … }`), so every lookup stays fully typed without `any`.

The **UI side** keeps a parallel, small map in `features/canvas/nodeAppearance.ts` (icon, accent colour, `summarize(config)` for the one-line text on the node) and `features/inspector/forms/index.ts` (which form component to render). Keeping React-specific things out of the domain keeps the domain testable in plain Node.

Validation, simulation and export all look up behaviour in the registry instead of using `switch (node.kind)` scattered across files.

---

## 7. State Management (Zustand)

One store built from slices, persisted to `localStorage`.

```ts
interface WorkflowSlice {
  meta: { id: string; name: string; description?: string };
  nodes: FlowNode[];          // React Flow nodes: data = { name, description, config }
  edges: FlowEdge[];
  onNodesChange: OnNodesChange<FlowNode>;
  onEdgesChange: OnEdgesChange<FlowEdge>;
  onConnect: OnConnect;
  addNode: (kind: NodeKind, position: Position) => void;
  updateNodeData: (id: string, patch: Partial<NodeData>) => void;
  duplicateNode: (id: string) => void;
  loadWorkflow: (workflow: Workflow) => void;
}

interface SelectionSlice {
  selectedNodeId: string | null;
  selectNode: (id: string | null) => void;
}

interface VersionsSlice {
  versions: WorkflowVersion[];
  saveVersion: (message?: string) => void;
  rollbackTo: (versionId: string) => void;
}

interface SimulationSlice {
  run: SimulationRun | null;  // full trace from the engine
  cursor: number;             // which step is being shown
  isPlaying: boolean;
  speed: 0.5 | 1 | 2 | 4;
  startSimulation: (mockEvent: unknown) => void;
  setCursor: (index: number) => void;
  stopSimulation: () => void;
}
```

Practical tips:
- **Select narrowly**: `useWorkflowStore(s => s.selectedNodeId)` rather than the whole store, and use `useShallow` for multiple fields.
- **Validation is derived, not stored.** The `useValidation()` hook builds the domain workflow from nodes and edges, debounces about 150 ms, and memoises the result. Positions don't affect validation, so key the memo on a "logical" fingerprint (IDs, kinds, configs, edges) to skip re-validating while dragging.
- **Persist** with a storage key like `flowcanvas:v1` and a `version` number plus a `migrate` function, so future changes don't break saved data. Don't persist the simulation slice.
- Wrap storage reads in `try/catch`. If data is corrupt, start fresh and show a toast.

---

## 8. Phase-by-Phase Build Plan

Every phase ends with: **typecheck passes, lint passes, tests pass, and a commit is made.**

### Phase 0 — Project Setup

1. `npm create vite@latest flowcanvas -- --template react-ts`
2. Install the runtime packages: `@xyflow/react zustand zod jsondiffpatch nanoid clsx lucide-react`
3. Install the dev packages: Tailwind, ESLint (typescript-eslint, react-hooks plugin), Prettier, Jest, ts-jest, jest-environment-jsdom, @testing-library/react, @testing-library/jest-dom, ajv, @playwright/test, tsx.
4. Set `tsconfig`: `strict: true`, `noUncheckedIndexedAccess: true`, path alias `@/` → `src/`.
5. Configure Jest for TS and the path alias. In `jest.setup.ts`, add `@testing-library/jest-dom` and a `ResizeObserver` stub, because React Flow needs it in jsdom.
6. Add scripts: `dev`, `build`, `preview`, `typecheck`, `lint`, `format`, `test`, `test:coverage`, `test:e2e`, `generate:schema`.
7. Create the folder skeleton, a minimal `README.md`, `.gitignore` and `.editorconfig`.
8. Initial commit: `chore: scaffold vite react-ts project with tooling`.

### Phase 1 — Canvas and Custom Nodes (FR-1)

**Build:**
1. Domain types and the four node definitions (schema plus defaults only for now).
2. `workflowSlice` with React Flow change handlers and `addNode`.
3. `WorkflowCanvas` with `<ReactFlow>`, `<Background>`, `<Controls>` and `<MiniMap>`.
   - Define `nodeTypes` **outside** the component (or memoise it), or React Flow re-mounts nodes on every render.
4. A `BaseNode` shell (header with icon, name, summary line, status ring) and four thin per-type components that set the handles.
5. `NodePalette`: HTML5 drag (`dataTransfer.setData('application/flowcanvas', kind)`). On the canvas `onDrop`, convert coordinates with `screenToFlowPosition`. Also support click-to-add at the viewport centre.
6. `isValidConnection`: reject self-loops, edges into a trigger and duplicate edges. Limit each output handle to one edge (FR-3.7 also catches this).
7. Delete with `deleteKeyCode`, duplicate with Ctrl/Cmd+D.
8. Persistence with the `persist` middleware.
9. Two sample workflows in `src/samples/` (e.g. *Invoice approval* and *Order fulfilment*) plus a "Load sample" menu.

**Done when:** AC-1a, AC-1b and AC-1c pass manually.

### Phase 2 — Property Inspector (FR-2)

**Build:**
1. `Inspector` reads `selectedNodeId` and renders the right form from the forms map. With nothing selected, it shows a workflow name/description form.
2. Small, reusable **field primitives** in `features/inspector/fields/`:
   - `TextField`, `TextAreaField`, `SelectField`, `NumberField`
   - `KeyValueList` (headers, query, record fields)
   - `JsonField` (textarea plus parse check plus error)
   - `TemplateField`: a text input with an **"Insert variable"** button that opens the variable picker
3. **Condition rule builder**: match all/any toggle, rows of field (with picker) · operator · value, and add/remove buttons. Hide the value input for `is_empty`/`is_not_empty`.
4. **Variable picker.** Available variables are:
   - `trigger.*`: every path in the parsed sample payload (`listPaths(obj)` gives `order`, `order.total`, …)
   - `steps.<id>.*`: for each **upstream** node (from `getAncestors(graph, nodeId)` in `graph.ts`), its known output paths. For actions these come from the parsed mock response body. Show them as "Check credit → body.score".
5. Inline errors: run the node's Zod schema `safeParse(config)` and map `issue.path` to fields.
6. The `summarize(config)` text on the node updates as you type, because forms write straight to the store.

**Done when:** AC-2a, AC-2b and AC-2c pass.

### Phase 3 — Validation Engine (FR-3)

#### 3.1 Issue model

```ts
type Severity = 'error' | 'warning' | 'info';

interface ValidationIssue {
  code: IssueCode;          // e.g. 'CYCLE_DETECTED'
  severity: Severity;
  message: string;          // plain language, includes how to fix
  nodeIds: string[];        // nodes to highlight
  edgeIds: string[];        // edges to highlight
  field?: string;           // config path, for config issues
}
```

#### 3.2 Rules as small functions

```ts
type ValidationRule = (ctx: ValidationContext) => ValidationIssue[];

// ValidationContext is built once: the workflow + precomputed graph data
// (adjacency lists, incoming/outgoing maps, reachable set from the trigger).

export function validateWorkflow(workflow: Workflow): ValidationResult {
  const ctx = buildValidationContext(workflow);
  const issues = rules.flatMap((rule) => rule(ctx));
  return groupIssues(issues); // { issues, byNodeId, errorCount, warningCount }
}
```

Group rules by topic, a few per file:

| File | Rules | Codes |
|---|---|---|
| `rules/structure.ts` | trigger count, trigger has no input, empty workflow | `NO_TRIGGER`, `MULTIPLE_TRIGGERS`, `EMPTY_WORKFLOW` |
| `rules/connectivity.ts` | disconnected, unreachable, missing branch, multiple outgoing | `DISCONNECTED_NODE`, `UNREACHABLE_NODE`, `MISSING_BRANCH`, `MULTIPLE_OUTGOING` |
| `rules/cycles.ts` | circular dependencies | `CYCLE_DETECTED` |
| `rules/config.ts` | Zod config validation per node | `INVALID_CONFIG` |
| `rules/references.ts` | template references | `UNKNOWN_REFERENCE`, `REFERENCE_NOT_UPSTREAM`, `UNKNOWN_TRIGGER_FIELD` |

#### 3.3 Graph algorithms (`domain/graph.ts`)

- **Reachability:** BFS from the trigger over outgoing edges. Any node not visited is unreachable.
- **Ancestors of a node:** BFS over *incoming* edges. Used for "is this reference upstream?" and the variable picker.
- **Cycle detection:** DFS with three colours (unvisited / in progress / done). Reaching an "in progress" node means a back edge, so a cycle exists. Rebuild the cycle path from the DFS stack so every node in it can be highlighted.

```ts
export function findCycles(graph: Graph): string[][] {
  const state = new Map<string, 'visiting' | 'done'>();
  const stack: string[] = [];
  const cycles: string[][] = [];

  const visit = (nodeId: string) => {
    state.set(nodeId, 'visiting');
    stack.push(nodeId);

    for (const next of graph.outgoing.get(nodeId) ?? []) {
      const nextState = state.get(next);
      if (nextState === 'visiting') {
        // Back edge: everything on the stack from `next` onwards is part of the loop.
        cycles.push(stack.slice(stack.indexOf(next)));
      } else if (nextState === undefined) {
        visit(next);
      }
    }

    stack.pop();
    state.set(nodeId, 'done');
  };

  for (const nodeId of graph.nodeIds) {
    if (!state.has(nodeId)) visit(nodeId);
  }
  return cycles;
}
```

> Recursion is fine for realistic workflow sizes (hundreds of nodes). Mention this trade-off in the docs instead of over-engineering an iterative version.

#### 3.4 Reference checking

1. `extractReferences(text)` uses the regex `/\{\{\s*([\w.]+)\s*\}\}/g` and returns paths like `steps.n_42.body.id`.
2. For each node, gather strings with `definition.collectTemplates(config)`, plus condition rule `field`s.
3. For each reference:
   - starts with `trigger.` → check that the path exists in the parsed sample payload, otherwise **warning** (`UNKNOWN_TRIGGER_FIELD`).
   - starts with `steps.<id>` → the node must exist (`UNKNOWN_REFERENCE`, error) and must be an ancestor (`REFERENCE_NOT_UPSTREAM`, error).
   - anything else → `UNKNOWN_REFERENCE`.

#### 3.5 UI

- `useValidation()` returns the result, and canvas nodes read `byNodeId[node.id]` for their red/amber ring.
- `ProblemsPanel` lists issues sorted by severity. Clicking one calls `selectNode` and `fitView({ nodes: [{ id }], duration: 300 })`.
- `TopBar` shows a status badge. The Simulate and Export buttons are disabled with a tooltip while errors exist.

**Done when:** AC-3a to AC-3c pass, and every rule has unit tests (one passing and one failing case each).

### Phase 4 — Export, Import and JSON Schema (FR-6)

> Export comes before versioning because version snapshots and export share the same conversion code.

1. `domain/spec/specSchema.ts`: the Zod schema for the spec format in §5.4.
2. `toSpec(workflow, versionNumber)`: build `next` from edges, strip design-time fields, sort deterministically, then `specSchema.parse(...)` as a final check.
3. `fromSpec(json)`: `safeParse`. On success, rebuild nodes and edges (positions from `layout`, or a simple left-to-right fallback layout). On failure, return readable errors.
4. `scripts/generate-schema.ts`: `z.toJSONSchema(specSchema)` → `schema/workflow-spec.v1.json`. Commit the generated file.
5. `ExportDialog`: JSON preview, copy button, download button (`Blob` + `URL.createObjectURL`), and an import file input.
6. Tests:
   - the exported sample validates against `schema/workflow-spec.v1.json` with **Ajv** (AC-6a)
   - round trip: `toSpec(fromSpec(toSpec(w)))` deep-equals `toSpec(w)` (AC-6b)
   - malformed import returns errors instead of throwing.
7. Write `docs/WORKFLOW_SPEC.md`: field-by-field explanation, the `next` semantics, an example, and a versioning policy for the spec.

### Phase 5 — Version History (FR-4)

```ts
interface WorkflowVersion {
  id: string;
  number: number;          // 1, 2, 3...
  message?: string;
  createdAt: string;       // ISO
  snapshot: Workflow;      // full domain workflow, including positions
  fingerprint: string;     // stable string of the logical content
}
```

1. **Save:** build the workflow, compute the fingerprint (stable `JSON.stringify` with sorted keys and nodes), and refuse if it equals the latest version's fingerprint (FR-4.2).
2. **Unsaved-changes indicator:** compare the current fingerprint with the latest version's.
3. **Diff:**
   - `diffWorkflows(a, b)` (custom and small): match nodes and edges by ID → `{ addedNodes, removedNodes, changedNodes: [{ id, name, changedFields: string[] }], movedNodes, addedEdges, removedEdges }`. It powers the plain-language summary ("Changed 'Amount over 10k?': rules[0].value 10000 → 5000") and canvas highlighting.
   - **JSON view**: `jsondiffpatch` with `objectHash: (item) => item.id`, so arrays match by ID instead of by index, rendered with its HTML formatter (import its CSS). Compare **export specs** rather than raw store data for a cleaner diff.
4. **Visual diff (Should):** a "Show on canvas" toggle that tints added nodes green, changed nodes amber and removed nodes as ghost outlines.
5. **Rollback:** confirm if there are unsaved changes, `loadWorkflow(version.snapshot)`, then `saveVersion('Rolled back to v' + n)` (non-destructive, FR-4.7).
6. Store versions **per workflow ID**. Watch storage size: snapshots are small, but cap history (e.g. 100 versions) and mention that in the docs.

**Done when:** AC-4a and AC-4b pass, and `diffWorkflows` has unit tests.

### Phase 6 — Simulation Engine (FR-5)

#### 6.1 Key design decision: compute the trace first, then animate it

The engine is a **pure function** that runs the whole simulation instantly and returns a list of steps. The UI then just moves a cursor through that list. This makes the engine trivially testable, makes "step back" free, and keeps timers out of the logic.

```ts
interface SimulationStep {
  index: number;
  nodeId: string;
  status: 'completed' | 'failed';
  startedAtMs: number;          // virtual clock
  input: RunContext;            // snapshot before the node ran
  resolvedParams?: unknown;     // e.g. the final URL/body after templates
  output?: unknown;
  branch?: string;              // 'true' | 'false' for conditions
  explanation?: string;         // "trigger.order.total (15000) greater_than 10000 → Yes"
  traversedEdgeId?: string;
  logs: string[];
}

interface SimulationRun {
  status: 'completed' | 'failed' | 'step_limit_reached';
  steps: SimulationStep[];
  skippedNodeIds: string[];     // nodes never visited
  finalContext: RunContext;
  totalSimulatedMs: number;
}
```

#### 6.2 The loop

```ts
const MAX_STEPS = 1000;

export function simulateWorkflow(workflow: Workflow, mockEvent: unknown): SimulationRun {
  const graph = buildGraph(workflow);
  const context: RunContext = { trigger: mockEvent, steps: {} };
  const steps: SimulationStep[] = [];
  let clockMs = 0;
  let current = findTrigger(workflow);

  while (current && steps.length < MAX_STEPS) {
    const definition = nodeDefinitions[current.kind];
    const result = definition.simulate({ config: current.config, context, nowMs: clockMs });
    const nextEdge = pickOutgoingEdge(graph, current.id, result.branch);

    steps.push({
      index: steps.length,
      nodeId: current.id,
      status: result.failed ? 'failed' : 'completed',
      startedAtMs: clockMs,
      input: structuredClone(context),
      resolvedParams: result.resolvedParams,
      output: result.output,
      branch: result.branch,
      explanation: result.explanation,
      traversedEdgeId: result.failed ? undefined : nextEdge?.id,
      logs: result.logs,
    });

    if (result.failed) return finish('failed');

    context.steps[current.id] = result.output;
    clockMs += result.delayMs ?? 0;
    current = nextEdge ? graph.nodeById.get(nextEdge.target) : undefined;
  }

  return finish(current ? 'step_limit_reached' : 'completed');
}
// `finish` is a small closure that packages status, steps, skipped nodes,
// final context and total simulated time into a SimulationRun.
```

Per-type `simulate` behaviour (each lives in its node definition file):

| Node | Simulate behaviour |
|---|---|
| Trigger | Output is the mock event. Log "Triggered by event X". |
| Condition | `evaluateCondition(config, context)` → `branch: 'true' \| 'false'` plus an explanation listing each rule's actual value and result. |
| Action | Resolve templates in URL, headers, body, etc. → `resolvedParams`. Output is the parsed mock response. Fails if `status >= 400`. |
| Delay | `delayMs` from amount × unit, or `until − now`. Output `{ resumedAt }`. |

#### 6.3 Condition evaluation (safe, no `eval`)

```ts
export function evaluateRule(rule: ConditionRule, context: RunContext): RuleResult {
  const actual = getValueAtPath(context, rule.field);
  const expected = coerceToTypeOf(actual, rule.value); // "10000" -> 10000 when actual is a number

  const passed = (() => {
    switch (rule.operator) {
      case 'equals': return actual === expected;
      case 'not_equals': return actual !== expected;
      case 'greater_than': return Number(actual) > Number(expected);
      // ...
      case 'is_empty': return actual === undefined || actual === null || actual === '';
    }
  })();

  return { rule, actual, passed };
}
```

`match: 'all'` uses `every` and `'any'` uses `some`.

#### 6.4 Playback UI

- `useSimulationPlayer()`: while `isPlaying`, a `setInterval` (base 800 ms ÷ speed) moves the cursor forward and stops at the end. Controls: play/pause, step ±1, reset, speed.
- **Canvas state per node** is derived from `run` and `cursor`:
  - `active` = `steps[cursor].nodeId`
  - `completed` = nodes of steps before the cursor
  - `failed` = a failed step at or before the cursor
  - `skipped` = `run.skippedNodeIds` (shown once the run reaches the end)
- **Edge animation:** a custom `SimulationEdge` that, for traversed edges, draws a small dot moving along the path (SVG `<animateMotion>` on `getBezierPath`'s path), or simply sets `animated: true` with a highlight colour. Start with the simple option.
- **Lock editing** during simulation: `nodesDraggable={false}`, `nodesConnectable={false}`, `elementsSelectable` limited, and the inspector becomes read-only. Show an "Exit simulation" button.
- **StepInspector:** tabs for Input / Params / Output / Logs, using a small collapsible `JsonTree` component.
- **Saved test cases (Should):** named mock events stored per workflow, selectable from a dropdown.

**Done when:** AC-5a to AC-5c pass, and engine unit tests cover both branches, failures, delays, template resolution and the step limit.

### Phase 7 — UI Polish and Design System

> Added at the project owner's request: a dedicated pass to make FlowCanvas look and feel like a professional product. It comes after simulation, so every screen exists, and before testing, so E2E tests target the final UI. It adds no new features; it makes the existing ones clear, consistent and pleasant to use. §9 stays the reference for layout and colours.

1. **Design tokens.** Define the palette in `src/index.css` with Tailwind's `@theme`: one accent colour, neutral greys, semantic colours (error, warning, success, info), the four node-kind colours, radii, shadows and a type scale. Components use these tokens instead of one-off colour classes or hex values, including SVG strokes (via CSS variables).
2. **Shared components** in `src/components/`: `Button` (primary, secondary, ghost, danger; icon-only with a tooltip), `Badge`, `Tabs`, `Tooltip`, `Dialog`, `PanelHeader`, `EmptyState` and `Kbd`. Replace hand-styled buttons and headers across the app with them.
3. **App shell.**
   - Top bar: logo mark, editable name, status badge, unsaved-changes dot, and grouped actions (Save version, Simulate, Export) with icons and tooltips that name their shortcuts.
   - Side panels and the bottom panel can be collapsed; the bottom panel has tabs with counts (`Problems (3)`, `Simulation`, `History (5)`).
   - An onboarding empty state on a blank canvas ("Drag a trigger here, or start from a sample").
4. **Canvas.**
   - A refined node card: a kind-coloured accent, icon tile, clear name and summary hierarchy, and consistent status rings for validation and simulation.
   - Handles with hover and "can connect here" states.
   - Edges with hover and selected states and clear arrowheads.
   - Styled controls and minimap that match the tokens.
5. **Inspector and panels.**
   - Consistent spacing, section headers and helper text.
   - Inline errors that stand out without shouting.
   - Monospace JSON fields.
   - Readable diff and step views.
6. **Feedback and motion.**
   - A toast for every completed action (saved, exported, imported, rolled back).
   - A confirmation dialog before anything destructive.
   - Short transitions (150–200 ms) that respect `prefers-reduced-motion`.
   - Empty, loading and error states for every panel.
7. **Accessibility pass.**
   - A visible focus ring on every interactive element and a logical tab order.
   - WCAG AA text contrast.
   - Colour is never the only signal.
   - Run axe on the main screens with `@axe-core/playwright` (ask before adding it).
8. **Consistency review.** Screenshot every main screen and state at 1280×720 and 1920×1080, fix misalignment, clipping, overflow and truncation, and keep the final screenshots in `docs/screenshots/` for the README.

Dark mode stays a stretch goal (requirements §5). The tokens should make it easy to add later, but it isn't part of this phase.

**Acceptance criteria:**
- AC-7a: Components take colours, radii and shadows only from the theme tokens.
- AC-7b: Every interactive element has hover, focus-visible and disabled styles, and a keyboard-only user can build, configure, validate, simulate and export a workflow.
- AC-7c: axe reports no serious or critical violations on the editor, the Problems, Simulation and History tabs, and the export dialog.
- AC-7d: The layout has no overlapping, clipped or horizontally scrolling UI from 1280×720 to 1920×1080.

**Done when:** AC-7a to AC-7d pass and the screenshots are committed.

### Phase 8 — Testing and Performance

#### Unit tests (Jest), the bulk of the value

| Module | Must test |
|---|---|
| `graph.ts` | reachability, ancestors, cycles (none / simple / self-loop / multiple) |
| each validation rule | one valid case, one invalid case, plus message and highlighted IDs |
| `templates.ts` / `paths.ts` | extraction, resolution, missing paths, nested arrays |
| `evaluateCondition.ts` | every operator, type coercion, all/any |
| `simulateWorkflow.ts` | true/false branch, failing action, delay clock, context growth, step limit |
| `diffWorkflows.ts` | add, remove, change, move |
| `toSpec` / `fromSpec` | schema validity (Ajv), round trip, bad input |
| store slices | `addNode`, `saveVersion` refusing duplicates, rollback creating a new version |

Component tests (React Testing Library) only where they add value, e.g. the rule builder adding and removing rows.

#### E2E tests (Playwright), the main journeys

1. **Build a flow:** add nodes (click-to-add is the most reliable; also test one real drag with `locator.dragTo`), connect handles, and check the problems panel updates.
2. **Validation:** create a cycle and check the error appears. Fix it and check the error clears.
3. **Configure and simulate:** load a sample, run with a high-value event, and assert the Yes path is active and the timeline has N steps.
4. **Version and rollback:** save v1, edit, save v2, diff, roll back, and check v3 exists.
5. **Export:** the download contains valid JSON with `specVersion`.

Tips: add `data-testid` attributes on palette items, handles (`handle-<nodeId>-<handleId>`), panels and buttons. React Flow handles can be targeted with `.react-flow__handle` plus the node's selector. Run E2E against `vite preview` (the production build).

#### Performance numbers (for the deliverable)

- `scripts/` or a Jest test with a `generateLargeWorkflow(n)` helper. Measure `validateWorkflow` for n = 100 / 500 / 1000 and `simulateWorkflow` for a 100-step chain with `performance.now()`, taking the median of 10 runs.
- Canvas: load 200 and 500 nodes and note interaction smoothness (Chrome DevTools Performance panel, FPS meter).
- Record everything in `docs/TEST_RESULTS.md` with machine specs.

React Flow performance basics: memoise custom node components (`React.memo`), keep `nodeTypes`/`edgeTypes` stable, and select only what each node needs from the store.

### Phase 9 — Docs, Deployment and Demo

1. **README.md:** one-paragraph pitch, a screenshot or GIF, a feature list mapped to milestones, quick start (`npm install`, `npm run dev`), all scripts, project structure, testing, known limitations, next steps.
2. **docs/ARCHITECTURE.md:** the Mermaid diagram from §3, layer responsibilities, the registry pattern, the simulation "trace then play" design, and the key decisions with trade-offs (Zustand vs Redux, rule builder vs expressions, recursion in DFS).
3. **docs/WORKFLOW_SPEC.md:** from Phase 4.
4. **docs/TEST_RESULTS.md:** test counts, coverage table, E2E results, performance table.
5. **Deploy:** Vercel or Netlify (build `npm run build`, output `dist`). Add the live URL to the README.
6. **Record a demo** (3–5 minutes): build a flow → hit an error → fix it → configure → simulate both branches and a failure → save versions → diff → roll back → export.

### Phase 10 — Editor Power Features

> Added at the project owner's request, after the core phases: the features people try in their first minutes with an editor. Undo/redo and auto-layout are stretch goals from requirements §5. Deploying and recording the demo (Phase 9, items 5 and 6) move to after Phase 13, so the live link shows the finished app.

1. **Undo and redo.**
   - Ctrl/⌘+Z undoes and Ctrl/⌘+Shift+Z (or Ctrl+Y) redoes any change to the workflow: adding, moving, connecting, deleting, duplicating, editing settings, renaming and restoring a version. Undo and Redo buttons in the top bar have tooltips that name the shortcuts.
   - History holds snapshots of the workflow in its domain shape (`toWorkflow`), so selection, simulation and panel state are never part of it. A change is recorded once edits pause for 300 ms and never in the middle of a drag, so a burst of typing or one drag is a single step. Undoing records any pending change first.
   - It's kept in memory only, up to 100 steps, and is cleared when another workflow is loaded (a sample or an import). Undo is disabled while simulating, like other edits. Inside a text field the shortcuts keep the browser's own undo for that field.
2. **Tidy up (automatic layout).**
   - `layoutWorkflow(workflow, sizes)` in `src/domain/layout.ts`, a layered layout written for this graph rather than a library:
     - layers by longest path from the trigger, ignoring the edges that close a loop;
     - nodes in a layer ordered so a condition's Yes path sits above its No path, then a few barycentre sweeps to reduce crossings;
     - x from the layer, y from the average of a node's predecessors, with overlaps pushed apart.
   - Sizes come from React Flow's measured nodes, so the domain never sees React Flow.
   - A "Tidy up" button in the canvas controls moves the steps to their new positions over about 300 ms (instantly with reduced motion), then fits the view. It is one undo step.
3. **Share links.**
   - "Copy link" in the export dialog puts the whole workflow in the link's hash: its JSON, compressed with the browser's `CompressionStream` (`deflate-raw`) and base64url-encoded. The hash never reaches a server. The export format leaves out test data, so the link carries the workflow itself, sample payloads and mock responses included, and whoever opens it can simulate straight away.
   - Opening such a link checks it with the same Zod schema as saved work and loads it like an import, asking first if that would clear the canvas, then removes the hash from the address bar. Pasting a link into an open tab works too. A damaged link shows a clear message and changes nothing.
   - Like export, it's blocked while there are errors.

**Acceptance criteria:**
- AC-10a: Every kind of edit can be undone and redone. A burst of typing or a drag is a single step, selecting and simulating never create one, and loading another workflow clears the history.
- AC-10b: Tidy up lays out the samples and generated workflows from left to right with no overlapping steps, every edge that isn't part of a loop pointing right, Yes paths above No paths, and the same result every time. One undo reverses it.
- AC-10c: Opening a copied link in a fresh browser recreates the workflow: exporting it again gives the same file apart from `exportedAt` and `version`. A damaged link is rejected with a message.
- AC-10d: Unit tests cover recording history, the layout and the link encoding. E2E tests cover undo and redo, tidy up and opening a shared link.

**Done when:** AC-10a to AC-10d pass and the README and `TEST_RESULTS.md` describe the new features.

### Phase 11 — Test Workflows Like Code

> Added at the project owner's request. "On failure" paths and BPMN import are stretch goals from requirements §5; the test suite builds on saved test cases (FR-5.11). Failure paths come first, so coverage can count them.

1. **"On failure" paths for actions.**
   - An action gets a second, optional output, "On failure". When a simulated action fails (a mock status of 400 or more) and that output is connected, the step is marked failed and the run continues along it, with the failed response as the step's output. Without the connection the run stops, as now.
   - The registry says which outputs are optional, so validation doesn't ask for a failure path. The canvas, the Next step fields, the timeline and diffs pick the new output up from the registry.
   - **The export format has to change; confirm the approach with the project owner before building it.** The default is to keep `next` as it is, add an optional `onFailure` target to action nodes, and call it `specVersion` 1.1.0, while still reading 1.0.0 files. An older reader would ignore `onFailure` and stop at the failure. That arguably changes the file's meaning, which `WORKFLOW_SPEC.md` treats as a major change. Update the JSON Schema, `WORKFLOW_SPEC.md` and the round-trip tests.
2. **Test suite with path coverage.**
   - A test case can hold an expected result: the step the run ends at, and whether it completes or fails there. "Expect this result" on a finished run saves it, like a snapshot test. Saved test cases without one stay valid.
   - `runTestCases` and `measureCoverage` in `src/domain/simulation/`. Coverage counts each connected output of a node that has more than one (condition branches and failure paths), and reports the outputs no test leaves by and the steps no test reaches.
   - Results are derived, like validation: a debounced hook reruns every test case after each change, so editing a rule turns a test red at once. They aren't run while there are errors.
   - The Simulation tab lists each case as passed, failed (with the expected and actual result) or without an expectation, plus a summary such as "Tests cover 3 of 4 paths". "Show untested paths" marks those outputs and steps on the canvas, reusing the comparison highlight.
3. **BPMN import.**
   - The Import button also accepts `.bpmn` files. The browser's `DOMParser` reads the XML into plain objects (in `src/features/export`), and `fromBpmn` in `src/domain/bpmn/` maps them to a workflow:
     - a start event becomes a trigger (message → an event, timer → a schedule, none → started by hand);
     - a service task becomes "Call an API", a send task "Send an email", and any other task "Call an API" with the task's name;
     - an exclusive gateway with two outgoing flows becomes a condition. The default or unconditioned flow is No; a simple expression such as `${amount > 10000}` becomes a rule, and anything else is left for the user to fill in. Gateways that only merge paths are passed through;
     - a timer event with an ISO 8601 duration becomes a delay, and end events end the path;
     - positions come from the diagram's shapes.
   - Anything else (parallel gateways, subprocesses, boundary events) is named in a message rather than dropped silently. If what's left can't form a workflow, the import is refused.
   - Test fixtures are small BPMN files written for the tests, in the style of the Camunda examples.

**Acceptance criteria:**
- AC-11a: A failing action with a connected failure path continues along it in simulation, validation never requires a failure path, and exported files round-trip and match the updated JSON Schema.
- AC-11b: Test cases with expected results pass or fail correctly and update shortly after each edit. Coverage reports exactly the outputs and steps no test reaches, in the panel and on the canvas.
- AC-11c: Importing the BPMN fixtures gives workflows with the expected steps, connections and positions. Unsupported elements are named, and invalid XML is rejected with a message.
- AC-11d: Unit tests cover failure paths in the simulator and validation, the test runner, coverage and the BPMN mapping. E2E tests cover a run down a failure path, the test suite and a BPMN import.

**Done when:** AC-11a to AC-11d pass and the README, `ARCHITECTURE.md`, `WORKFLOW_SPEC.md` and `TEST_RESULTS.md` are updated.

### Phase 12 — Several Workflows

> Added at the project owner's request. Requirements §12 (question 2) defaults to "several saved workflows in a simple list". Until now FlowCanvas kept one workflow at a time, and loading a sample or a file replaced it.

1. **A list of workflows.**
   - The store keeps the drafts of the workflows that aren't open, in their domain shape, most recently open first. The open workflow stays in React Flow's shape as now, so editing doesn't change. Saved data gains an `otherWorkflows` list that defaults to empty, so data saved before this phase loads as a list of one without a new storage version.
   - Versions and test cases are already kept by workflow id, so each workflow brings its own back when it's opened.
   - A "Workflows" button in the top bar, before the workflow name, opens a dialog listing every workflow with its name and step count, the open one marked. Each row can open or delete its workflow.
2. **New, switch and delete.**
   - "New workflow" in the dialog keeps the current draft in the list and opens a blank "Untitled workflow", numbered if that name is taken. Opening another workflow keeps the current draft too. Neither asks first, because nothing is lost.
   - Switching works like loading does now: it ends a simulation or a comparison and clears the undo history.
   - A workflow with no steps and no saved versions isn't kept when you leave it, so the list doesn't fill up with blank canvases.
   - Deleting asks first and removes the workflow's draft, versions and test cases. Deleting the open workflow opens the most recent other one, or a blank one if none is left.
3. **Samples, imports and shared links add to the list.**
   - Loading a sample, importing a file or opening a shared link adds a workflow and opens it, without the "Replace workflow" question. A sample gets a number when its name is taken, like a new workflow. Imported and shared workflows keep their names, so an export still round-trips.
   - A file or link with the id of a workflow already in the list is that workflow, so it asks before replacing that workflow's draft. Its versions and test cases stay.

**Acceptance criteria:**
- AC-12a: New workflow and switching keep every draft. Each workflow keeps its own draft, versions and test cases, and the list survives a reload.
- AC-12b: Samples, imports and shared links are added to the list without asking, except a workflow already in the list, which asks before its draft is replaced. Blank workflows aren't kept.
- AC-12c: Deleting asks first and removes the workflow's versions and test cases too. Deleting the open workflow opens another one. Data saved before this phase loads as a list of one.
- AC-12d: Unit tests cover the store actions and loading saved data. An E2E test creates, switches between, reloads and deletes workflows, and axe checks the workflows dialog.

**Done when:** AC-12a to AC-12d pass and the README, `ARCHITECTURE.md` and `TEST_RESULTS.md` are updated.

### Phase 13 — Final Audit

> Added at the project owner's request: before deploying, cross-check the whole project against the requirements, this guide and the code rules, as an outside reviewer would.

1. **Code rules, checked by script over every file.** File and function length, `any`, non-null assertions, type assertions, `eslint-disable` comments, `console` calls, TODOs, commented-out code, default exports, JSDoc placement, `data-testid` use, unused exports, files and dependencies, import order and boolean names. Each exception is either fixed or listed with its reason.
2. **Architecture rules.** `src/domain` imports nothing from React, the store or `features`. Only the registry describes node kinds. `toWorkflow` is the only mapper. Validation and test results are derived, never stored. Simulation is trace-then-play. Nothing is evaluated from strings.
3. **Requirements traceability.** Every functional and non-functional requirement and the §13 checklist get a status with evidence: the code, the test that covers it, or a manual check in the production build.
4. **Working flow.** Exploratory sessions in the production build across the journeys and where features meet: switching workflows during a simulation or comparison, undo around imports and restores, test cases across workflows, damaged saved data. Keyboard and screen reader names are checked along the way.
5. **Folder structure.** Each folder has one clear job, similar files share a shape, and nothing sits in the wrong layer.
6. **Security and robustness.** Every way untrusted data enters (imports, share links, saved data) is validated. No HTML injection sinks. `npm audit` for the dependencies.
7. **Docs and git.** Every claim in the README, `ARCHITECTURE.md`, `WORKFLOW_SPEC.md` and `TEST_RESULTS.md` matches the code and the measurements. Commit messages follow the rules, and nothing tracked should be ignored.
8. **Findings.** `docs/AUDIT.md` records the method, the results and each finding with its severity and outcome. Defects are fixed in focused commits with a test that fails without the fix.

**Acceptance criteria:**
- AC-13a: Every scripted check passes, or each exception is listed with its reason.
- AC-13b: Every requirement has a status and evidence.
- AC-13c: Every defect found is fixed with a test, or recorded as accepted with a reason.
- AC-13d: `docs/AUDIT.md` describes the method, results and findings, and the README links to it.

**Done when:** AC-13a to AC-13d pass with typecheck, lint, unit and E2E tests green, and Phase 9's deploy and demo can go ahead.

---

## 9. UI Layout and Design

```
┌──────────────────────────────────────────────────────────────────────────┐
│ FlowCanvas │ Invoice approval ✎ │ ● 2 errors │ [Save version] [Simulate] [Export] │
├──────────┬──────────────────────────────────────────────┬────────────────┤
│ PALETTE  │                                              │ INSPECTOR      │
│ ▶ Trigger│              CANVAS (React Flow)             │ Name ______    │
│ ◆ Condit.│                                              │ Type [HTTP ▾]  │
│ ⚡ Action │      [Trigger] → ◆ → [Action]               │ URL  ______ {x}│
│ ⏱ Delay  │                    ↘ [Delay]                 │ Headers + Add  │
│          │                                    [minimap] │                │
│ Samples ▾│                                              │                │
├──────────┴──────────────────────────────────────────────┴────────────────┤
│ [Problems (3)] [Simulation] [History]                         bottom panel│
└──────────────────────────────────────────────────────────────────────────┘
```

- **Node colours:** Trigger = emerald, Condition = amber, Action = blue, Delay = violet. Always pair the colour with an icon and label.
- **Status rings:** error = red, warning = amber, active = pulsing blue, completed = green check, failed = red ×, skipped = greyed out.
- **Condition handles** are labelled "Yes"/"No" next to the handle.
- Keep it calm and professional: neutral greys, one accent colour, consistent spacing, no gradients everywhere.

---

## 10. Code Quality Standards

These are non-negotiable and repeated in `prompt.md` for Claude Code.

### 10.1 Write less, write clearly
- Write the **smallest amount of code that correctly solves the problem**. Don't build speculative abstractions, unused options or "future-proof" layers.
- Use **complex code only where the problem is complex** (graph algorithms, the simulation loop). Everything else stays boring and obvious.
- Prefer a well-known small library over hand-rolling a big feature, and hand-roll small things instead of adding a dependency for five lines.
- Leave no dead code, commented-out blocks, stray `console.log`s or TODOs without context.

### 10.2 Structure
- Files have one clear responsibility. Aim for **under ~200 lines per file** and under ~40 lines per function, and split when a file is doing two jobs.
- Domain logic is pure functions in `src/domain`, with no React and no store access.
- Components are presentational where possible, with logic in hooks or domain functions.
- No duplicated logic: if two places need it, it belongs in one shared function.

### 10.3 TypeScript
- `strict` mode, no `any` (use `unknown` and narrow it), no non-null `!` assertions unless they're truly safe with a reason.
- Types are inferred from Zod schemas where possible, so there's a single source of truth.
- Use discriminated unions for node kinds and results.

### 10.4 Naming (read like a person wrote it)
- Use descriptive, natural names: `findUnreachableNodes`, `selectedNodeId`, `resolveTemplateString`, `hasUnsavedChanges`.
- Booleans read as questions: `isPlaying`, `canExport`, `hasErrors`.
- Event handlers: `handleDrop`, `handleConnect`. Props: `onSelect`.
- Avoid cryptic abbreviations (`wfNdArr`), meaningless names (`data2`, `temp`, `helper`) and over-long names (`theCurrentlySelectedWorkflowNodeIdentifier`).

### 10.5 Comments (sound like a person wrote them)
- Comment **why**, not what. The code already says what.
- Keep comments short and conversational, like a teammate's note:
  - Good: `// React Flow re-mounts nodes if this object changes, so keep it outside the component.`
  - Good: `// Recursion is fine here, since workflows realistically stay in the hundreds of nodes.`
  - Bad: `// This function adds a node` above `function addNode()`
  - Bad: banner blocks, `/** @param x the x */` boilerplate on every function, emojis, or comments on every line
- Use JSDoc only on public domain functions where the behaviour isn't obvious.

### 10.6 Consistency
- Prettier formatting, ESLint clean, consistent import order, named exports (default export only where a tool requires it).

---

## 11. Git Workflow and Commit Rules

- **Conventional Commits**: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`, `style:`, `perf:`, with an optional scope: `feat(validation): detect circular dependencies`.
- Subject in the imperative mood, at most 72 characters, no trailing period. Add a body when the *why* isn't obvious.
- **Small, focused commits**: one logical change each. Every commit should build and pass tests.
- Commit at the end of each meaningful step, not one giant commit per phase.
- Work on `main` with short-lived feature branches if you like (`feat/simulation-engine`), merging when green.
- **No AI attribution in history.** Commits must not contain `Co-Authored-By: Claude …`, "Generated with Claude Code", or any similar trailer or footer. Commits are authored by your own git identity (`git config user.name` / `user.email`).
- Never commit secrets, `.env` files, `node_modules` or `dist`.

Example history:
```
chore: scaffold vite react-ts project with tooling
feat(domain): add workflow types and node definitions
feat(canvas): render custom trigger, condition, action and delay nodes
feat(canvas): add node palette with drag and click to add
feat(store): persist workflow to local storage
feat(inspector): add condition rule builder
feat(validation): detect circular dependencies
test(validation): cover reachability and cycle rules
...
```

---

## 12. Working with Claude Code

1. Put `PROJECT_REQUIREMENTS.md` and `IMPLEMENTATION_GUIDE.md` in the repo under `docs/`.
2. Disable AI co-author lines in **project settings** as a safety net, in `.claude/settings.json`:
   ```json
   {
     "includeCoAuthoredBy": false
   }
   ```
   Newer Claude Code versions may use an `attribution` setting instead (empty strings for commit and PR). Check `/config` or the Claude Code settings docs for your version. Verify after the first commit with `git log -1 --format=%B`.
3. Ask Claude Code to create a short **`CLAUDE.md`** at the repo root containing the code quality and git rules, so they're re-loaded in every new session.
4. Paste `prompt.md` as the first message.
5. Review after each phase: run the app, read the diff, ask "why" about anything you don't understand. You'll present this project and write a reflection on what you owned, so make sure you can explain every part.

---

## 13. 16-Day Schedule

| Day | Focus | Output |
|---|---|---|
| 1 | Phase 0 setup, domain types, node definitions | Tooling green, types committed |
| 2 | Phase 1 canvas, custom nodes, store | Nodes render and connect |
| 3 | Phase 1 palette, drag/drop, persistence, samples | AC-1 passes |
| 4 | Phase 2 inspector shell and field primitives, trigger/delay forms | |
| 5 | Phase 2 condition builder, action form, variable picker | AC-2 passes |
| 6 | Phase 3 graph utils, structure/connectivity/cycle rules plus tests | |
| 7 | Phase 3 config/reference rules, problems panel, canvas markers | AC-3 passes |
| 8 | Phase 4 spec schema, export/import, generated JSON Schema, tests | AC-6 passes |
| 9 | Phase 5 versions, diff, rollback | AC-4 passes |
| 10 | Phase 6 engine and condition evaluation plus unit tests | Engine done |
| 11 | Phase 6 playback, animation, step inspector | AC-5 passes |
| 12 | Phase 7 design tokens, shared components, app shell | |
| 13 | Phase 7 canvas, inspector and panel polish, accessibility pass | AC-7 passes |
| 14 | Phase 8 E2E tests, performance measurement | Test results |
| 15 | Fix bugs, README, architecture and spec docs | Docs done |
| 16 | Phase 9 deploy, record demo, prepare presentation | Submission ready |

Buffer: you have until **16 Feb 2027**, so stretch goals (undo/redo, auto-layout, BPMN import) can go after day 16.

---

## 14. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Messy state as features pile up | Slices, a single domain mapper, derived validation, narrow selectors |
| Simulation logic tangled with animation | Trace-then-play design (§6.1) |
| Running out of time on the simulator | Build it on days 10–11 with the simple edge animation first, and polish later |
| Flaky drag-and-drop E2E tests | Click-to-add plus `data-testid`, and test only one real drag |
| Library API differences (React Flow v12, Zod v4) | Check current docs and keep wrappers thin |
| `localStorage` corruption or schema changes | Versioned persist key plus `migrate` and a `try/catch` fallback |
| Scope creep | Finish the Must items in §13 before any stretch goal |

---

## 15. Presentation and Reflection Tips

**10-minute structure**
1. Problem (1 min): processes trapped in documents.
2. Solution and live demo (4 min): build → validate → simulate → version → export.
3. Design (2 min): architecture diagram, registry pattern, trace-then-play.
4. Challenges (1.5 min): cycle detection and highlighting, upstream-only variables, syncing animation with state.
5. Results (1 min): test counts, coverage, performance numbers.
6. Next steps (0.5 min): parallel branches, BPMN import, a real backend orchestrator, collaboration.

**Reflection prompts:** What was hardest and how did you solve it? Which design decision would you change? What did you learn about graph algorithms, state management and testing? Which parts did you personally design or debug?
