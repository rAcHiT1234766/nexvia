import type { StateCreator } from 'zustand';

import type { Workflow } from '@/domain/types';
import { createId } from '@/lib/ids';
import { pickUnusedName } from '@/lib/pickUnusedName';

import type { WorkflowStore } from './useWorkflowStore';
import { toWorkflow } from './workflowMapping';
import { createEmptyWorkflow } from './workflowSlice';

export interface WorkflowsSlice {
  // Drafts of the workflows that aren't open, most recently open first.
  otherWorkflows: Workflow[];
  // Opens a new workflow, blank or copied from a sample, under a name no other workflow has.
  createWorkflow: (template?: Workflow) => void;
  // Opens an imported or shared workflow. One with the id of a workflow in the list is that
  // workflow, so it replaces that draft.
  addWorkflow: (workflow: Workflow) => void;
  openWorkflow: (workflowId: string) => void;
  // Deletes the workflow's versions and test cases too.
  deleteWorkflow: (workflowId: string) => void;
}

const withoutKey = <TValue>(record: Record<string, TValue>, key: string) =>
  Object.fromEntries(Object.entries(record).filter(([entryKey]) => entryKey !== key));

export const createWorkflowsSlice: StateCreator<
  WorkflowStore,
  [['zustand/persist', unknown]],
  [],
  WorkflowsSlice
> = (set, get) => {
  // The open workflow moves to the front of the list as it's left, unless it's a blank canvas
  // with no versions, so the list doesn't fill up with those.
  const keepOpenDraft = (otherWorkflows: Workflow[]): Workflow[] => {
    const draft = toWorkflow(get());
    const isBlank = draft.nodes.length === 0 && !get().versionsByWorkflowId[draft.id]?.length;
    return isBlank ? otherWorkflows : [draft, ...otherWorkflows];
  };

  const open = (workflow: Workflow, otherWorkflows: Workflow[]) => {
    set({ otherWorkflows });
    get().loadWorkflow(workflow);
  };

  return {
    otherWorkflows: [],

    createWorkflow: (template = createEmptyWorkflow()) => {
      const otherWorkflows = keepOpenDraft(get().otherWorkflows);
      const name = pickUnusedName(template.name, new Set(otherWorkflows.map(({ name }) => name)));
      open({ ...template, id: createId('wf'), name }, otherWorkflows);
    },

    addWorkflow: (workflow) => {
      if (workflow.id === get().meta.id) {
        get().loadWorkflow(workflow);
        return;
      }
      open(workflow, keepOpenDraft(get().otherWorkflows.filter(({ id }) => id !== workflow.id)));
    },

    openWorkflow: (workflowId) => {
      const workflow = get().otherWorkflows.find(({ id }) => id === workflowId);
      if (workflow) {
        get().addWorkflow(workflow);
      }
    },

    deleteWorkflow: (workflowId) => {
      const { meta, otherWorkflows, versionsByWorkflowId, testCasesByWorkflowId } = get();
      const remaining = otherWorkflows.filter(({ id }) => id !== workflowId);
      set({
        otherWorkflows: remaining,
        versionsByWorkflowId: withoutKey(versionsByWorkflowId, workflowId),
        testCasesByWorkflowId: withoutKey(testCasesByWorkflowId, workflowId),
      });
      if (workflowId === meta.id) {
        const [next = createEmptyWorkflow(), ...rest] = remaining;
        open(next, rest);
      }
    },
  };
};
