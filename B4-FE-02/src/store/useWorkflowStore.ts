import { z } from 'zod';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { workflowSchema } from '@/domain/types';
import { showToast } from '@/lib/toast';

import { fromWorkflow, toWorkflow } from './workflowMapping';
import { createWorkflowSlice, type WorkflowSlice } from './workflowSlice';

export type WorkflowStore = WorkflowSlice;

const persistedStateSchema = z.object({ workflow: workflowSchema });
type PersistedState = z.infer<typeof persistedStateSchema>;

export const useWorkflowStore = create<WorkflowStore>()(
  persist(
    (...args) => ({
      ...createWorkflowSlice(...args),
    }),
    {
      name: 'flowcanvas',
      version: 1,
      // Saved in the domain shape, so stored data doesn't depend on React Flow internals.
      partialize: (state): PersistedState => ({ workflow: toWorkflow(state) }),
      // Saved data that doesn't match the schema is treated as corrupt. Throwing here (like a
      // JSON parse failure) skips hydration and reports the error to onRehydrateStorage.
      merge: (persisted, current) =>
        persisted === undefined
          ? current
          : { ...current, ...fromWorkflow(persistedStateSchema.parse(persisted).workflow) },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          showToast("Your saved workflow couldn't be read, so FlowCanvas started a new one.");
        }
      },
    },
  ),
);
