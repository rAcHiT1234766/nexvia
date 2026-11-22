import {
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type OnEdgesChange,
  type OnNodesChange,
} from '@xyflow/react';
import type { StateCreator } from 'zustand';

import { canConnect, leavesOutput, type ConnectionAttempt } from '@/domain/connections';
import { createNode } from '@/domain/nodes/createNode';
import { nodeDefinitions } from '@/domain/nodes/registry';
import type { NodeKind, Position, Workflow } from '@/domain/types';
import { createId } from '@/lib/ids';

import { stoppedSimulation } from './simulationSlice';
import type { WorkflowStore } from './useWorkflowStore';
import {
  fromWorkflow,
  toFlowNode,
  toWorkflow,
  type FlowEdge,
  type FlowNode,
  type FlowNodeDataByKind,
  type WorkflowMeta,
} from './workflowMapping';

const DUPLICATE_OFFSET = 40;

export interface WorkflowSlice {
  meta: WorkflowMeta;
  nodes: FlowNode[];
  edges: FlowEdge[];
  onNodesChange: OnNodesChange<FlowNode>;
  onEdgesChange: OnEdgesChange<FlowEdge>;
  isValidConnection: (connection: ConnectionAttempt) => boolean;
  onConnect: (connection: Connection) => void;
  setNextStep: (source: string, sourceHandle: string, target: string | null) => void;
  addNode: (kind: NodeKind, position: Position) => void;
  duplicateSelectedNodes: () => void;
  selectNodes: (ids: readonly string[]) => void;
  moveNodes: (positions: ReadonlyMap<string, Position>) => void;
  updateNodeData: <TKind extends NodeKind>(id: string, data: FlowNodeDataByKind[TKind]) => void;
  updateWorkflowMeta: (patch: Partial<Omit<WorkflowMeta, 'id'>>) => void;
  loadWorkflow: (workflow: Workflow) => void;
}

function createEmptyWorkflow(): Workflow {
  return { id: createId('wf'), name: 'Untitled workflow', nodes: [], edges: [] };
}

export const createWorkflowSlice: StateCreator<
  WorkflowStore,
  [['zustand/persist', unknown]],
  [],
  WorkflowSlice
> = (set, get) => ({
  ...fromWorkflow(createEmptyWorkflow()),

  onNodesChange: (changes) => set({ nodes: applyNodeChanges(changes, get().nodes) }),
  onEdgesChange: (changes) => set({ edges: applyEdgeChanges(changes, get().edges) }),

  isValidConnection: (connection) => canConnect(toWorkflow(get()), connection),

  onConnect: (connection) => {
    const { source, target, sourceHandle } = connection;
    if (!sourceHandle || !get().isValidConnection(connection)) {
      return;
    }
    set({ edges: [...get().edges, { id: createId('e'), source, target, sourceHandle }] });
  },

  // The keyboard alternative to drawing an edge, so it replaces whatever the output led to.
  setNextStep: (source, sourceHandle, target) => {
    const otherEdges = get().edges.filter((edge) => !leavesOutput(edge, source, sourceHandle));
    if (target === null) {
      set({ edges: otherEdges });
    } else if (
      canConnect(toWorkflow({ ...get(), edges: otherEdges }), { source, sourceHandle, target })
    ) {
      set({ edges: [...otherEdges, { id: createId('e'), source, target, sourceHandle }] });
    }
  },

  addNode: (kind, position) => {
    const { nodes } = get();
    const name = pickUnusedName(nodeDefinitions[kind].label, new Set(nodes.map(nameOf)));
    const node = toFlowNode(createNode(kind, name, position));
    set({ nodes: [...deselectAll(nodes), { ...node, selected: true }] });
  },

  duplicateSelectedNodes: () => {
    const { nodes } = get();
    const usedNames = new Set(nodes.map(nameOf));
    const copies = nodes
      .filter((node) => node.selected)
      .map((node): FlowNode => {
        const name = pickUnusedName(node.data.name, usedNames);
        usedNames.add(name);
        const { x, y } = node.position;
        return {
          id: createId('n'),
          type: node.type,
          position: { x: x + DUPLICATE_OFFSET, y: y + DUPLICATE_OFFSET },
          // A shallow copy is enough: configs are only ever replaced, never mutated.
          data: { ...node.data, name },
          selected: true,
        };
      });

    if (copies.length > 0) {
      set({ nodes: [...deselectAll(nodes), ...copies] });
    }
  },

  selectNodes: (ids) => {
    const { nodes, edges } = get();
    set({ nodes: setSelection(nodes, new Set(ids)), edges: deselectAll(edges) });
  },

  moveNodes: (positions) =>
    set({
      nodes: get().nodes.map((node) => {
        const position = positions.get(node.id);
        return position ? { ...node, position } : node;
      }),
    }),

  updateNodeData: (id, data) =>
    set({ nodes: get().nodes.map((node) => (node.id === id ? { ...node, data } : node)) }),

  updateWorkflowMeta: (patch) => set({ meta: { ...get().meta, ...patch } }),

  // A simulation belongs to the workflow it ran on, so loading another one ends it. A mock event
  // typed for the same workflow is kept, such as when a version is restored.
  loadWorkflow: (workflow) =>
    set({
      ...fromWorkflow(workflow),
      ...stoppedSimulation,
      ...(workflow.id !== get().meta.id && { mockEventDraft: null }),
    }),
});

const nameOf = (node: FlowNode) => node.data.name;

interface Selectable {
  id: string;
  selected?: boolean;
}

// Only items whose selection changes are copied, so React Flow can skip re-rendering the rest.
function setSelection<TItem extends Selectable>(items: TItem[], selectedIds: ReadonlySet<string>) {
  return items.map((item) => {
    const isSelected = selectedIds.has(item.id);
    return Boolean(item.selected) === isSelected ? item : { ...item, selected: isSelected };
  });
}

const deselectAll = <TItem extends Selectable>(items: TItem[]) => setSelection(items, new Set());

// "Action", "Action 2", "Action 3"... so problem messages can tell nodes apart.
function pickUnusedName(name: string, usedNames: ReadonlySet<string>): string {
  if (!usedNames.has(name)) {
    return name;
  }
  const baseName = name.replace(/ \d+$/, '');
  let suffix = 2;
  while (usedNames.has(`${baseName} ${suffix}`)) {
    suffix += 1;
  }
  return `${baseName} ${suffix}`;
}
