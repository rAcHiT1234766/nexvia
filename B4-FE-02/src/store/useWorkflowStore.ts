import { z } from 'zod';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { workflowSchema } from '@/domain/types';
import { workflowVersionSchema } from '@/domain/versioning/version';
import { showToast } from '@/lib/toast';

import { createSimulationSlice, type SimulationSlice } from './simulationSlice';
import { createVersionsSlice, type VersionsSlice } from './versionsSlice';
import { fromWorkflow, toWorkflow } from './workflowMapping';
import { createWorkflowSlice, type WorkflowSlice } from './workflowSlice';

export type WorkflowStore = WorkflowSlice & VersionsSlice & SimulationSlice;

const persistedStateSchema = z.object({
  workflow: workflowSchema,
  versionsByWorkflowId: z.record(z.string(), z.array(workflowVersionSchema)),
});
type PersistedState = z.infer<typeof persistedStateSchema>;

// Version 1 was saved before version history existed, so it holds only the workflow.
const persistedV1Schema = persistedStateSchema.pick({ workflow: true });

export const useWorkflowStore = create<WorkflowStore>()(
  persist(
    (...args) => ({
      ...createWorkflowSlice(...args),
      ...createVersionsSlice(...args),
      ...createSimulationSlice(...args),
    }),
    {
      name: 'flowcanvas',
      version: 2,
      // Saved in the domain shape, so stored data doesn't depend on React Flow internals. A
      // simulation is only for the moment, so it isn't saved.
      partialize: (state): PersistedState => ({
        workflow: toWorkflow(state),
        versionsByWorkflowId: state.versionsByWorkflowId,
      }),
      migrate: (persisted) => ({ ...persistedV1Schema.parse(persisted), versionsByWorkflowId: {} }),
      // Saved data that doesn't match the schema is treated as corrupt. Throwing here (like a
      // JSON parse failure) skips hydration and reports the error to onRehydrateStorage.
      merge: (persisted, current) => {
        if (persisted === undefined) {
          return current;
        }
        const { workflow, versionsByWorkflowId } = persistedStateSchema.parse(persisted);
        return { ...current, ...fromWorkflow(workflow), versionsByWorkflowId };
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          showToast("Your saved workflow couldn't be read, so FlowCanvas started a new one.");
        }
      },
    },
  ),
);
