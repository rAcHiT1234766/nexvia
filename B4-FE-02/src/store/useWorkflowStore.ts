import { create } from 'zustand';

import { createWorkflowSlice, type WorkflowSlice } from './workflowSlice';

export type WorkflowStore = WorkflowSlice;

export const useWorkflowStore = create<WorkflowStore>()((...args) => ({
  ...createWorkflowSlice(...args),
}));
