import type { StateCreator } from 'zustand';

import type { Workflow } from '@/domain/types';

import { selectIsSimulating } from './simulationSlice';
import type { WorkflowStore } from './useWorkflowStore';
import { fromWorkflow, toWorkflow, type FlowGraph } from './workflowMapping';

// Edits closer together than this are one undo step, such as a burst of typing.
export const EDIT_PAUSE_MS = 300;
export const MAX_UNDO_STEPS = 100;

export interface HistorySlice {
  // Workflows to go back to, newest last, and workflows undone, most recently undone first.
  past: Workflow[];
  future: Workflow[];
  undo: () => void;
  redo: () => void;
}

// Snapshots come from the same mapper, so their keys are always in the same order.
const isSameWorkflow = (first: Workflow, second: Workflow) =>
  JSON.stringify(first) === JSON.stringify(second);

const isSameGraph = (first: FlowGraph, second: FlowGraph) =>
  first.nodes === second.nodes && first.edges === second.edges && first.meta === second.meta;

export const createHistorySlice: StateCreator<
  WorkflowStore,
  [['zustand/persist', unknown]],
  [],
  HistorySlice
> = (set, get, store) => {
  // The workflow as of the last recorded step. Selecting nodes changes the store but not the
  // snapshot, so it never becomes a step.
  let recorded: Workflow | undefined;
  let pendingTimer: ReturnType<typeof setTimeout> | undefined;

  const recordPendingChange = (): Workflow => {
    clearTimeout(pendingTimer);
    const current = toWorkflow(get());
    if (recorded && !isSameWorkflow(current, recorded)) {
      set({ past: [...get().past, recorded].slice(-MAX_UNDO_STEPS), future: [] });
    }
    recorded = current;
    return current;
  };

  const restore = (workflow: Workflow, stacks: Pick<HistorySlice, 'past' | 'future'>) => {
    recorded = workflow;
    const selectedIds = new Set(get().nodes.flatMap((node) => (node.selected ? [node.id] : [])));
    const { meta, nodes, edges } = fromWorkflow(workflow);
    set({
      ...stacks,
      meta,
      edges,
      nodes: nodes.map((node) => (selectedIds.has(node.id) ? { ...node, selected: true } : node)),
    });
  };

  // The saved workflow is loaded while the store is still being created, so that first update
  // has no previous state. There's nothing to undo yet.
  store.subscribe((state, previous: WorkflowStore | undefined) => {
    if (!previous) {
      return;
    }
    if (state.meta.id !== previous.meta.id) {
      // Another workflow was loaded, so there's nothing to go back to.
      clearTimeout(pendingTimer);
      recorded = toWorkflow(state);
      set({ past: [], future: [] });
    } else if (!isSameGraph(state, previous)) {
      recorded ??= toWorkflow(previous);
      clearTimeout(pendingTimer);
      // A drag is one step however long it pauses on the way, so it's recorded once it ends.
      if (!state.nodes.some((node) => node.dragging)) {
        pendingTimer = setTimeout(recordPendingChange, EDIT_PAUSE_MS);
      }
    }
  });

  return {
    past: [],
    future: [],

    undo: () => {
      if (selectIsSimulating(get())) {
        return;
      }
      const current = recordPendingChange();
      const { past, future } = get();
      const previous = past.at(-1);
      if (previous) {
        restore(previous, { past: past.slice(0, -1), future: [current, ...future] });
      }
    },

    redo: () => {
      if (selectIsSimulating(get())) {
        return;
      }
      const current = recordPendingChange();
      const [next, ...rest] = get().future;
      if (next) {
        restore(next, { past: [...get().past, current], future: rest });
      }
    },
  };
};
