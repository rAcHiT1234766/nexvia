import { z } from 'zod';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { testCaseSchema } from '@/domain/simulation/testCase';
import { workflowSchema } from '@/domain/types';
import { workflowVersionSchema } from '@/domain/versioning/version';
import { guardStorageWrites } from '@/lib/guardStorageWrites';
import { showToast } from '@/lib/toast';

import { createHistorySlice, type HistorySlice } from './historySlice';
import { createSimulationSlice, type SimulationSlice } from './simulationSlice';
import { createTestCasesSlice, type TestCasesSlice } from './testCasesSlice';
import { createVersionsSlice, type VersionsSlice } from './versionsSlice';
import { fromWorkflow, toWorkflow } from './workflowMapping';
import { createWorkflowSlice, type WorkflowSlice } from './workflowSlice';
import { createWorkflowsSlice, type WorkflowsSlice } from './workflowsSlice';

export type WorkflowStore = WorkflowSlice &
  WorkflowsSlice &
  HistorySlice &
  VersionsSlice &
  SimulationSlice &
  TestCasesSlice;

const persistedStateSchema = z.object({
  workflow: workflowSchema,
  versionsByWorkflowId: z.record(z.string(), z.array(workflowVersionSchema)),
  // These were added later without a new version, so data saved before then defaults to none.
  testCasesByWorkflowId: z.record(z.string(), z.array(testCaseSchema)).default({}),
  otherWorkflows: z.array(workflowSchema).default([]),
});
type PersistedState = z.infer<typeof persistedStateSchema>;

// Version 1 was saved before version history existed, so it holds only the workflow.
const persistedV1Schema = persistedStateSchema.pick({ workflow: true });

export const useWorkflowStore = create<WorkflowStore>()(
  persist(
    (...args) => ({
      ...createWorkflowSlice(...args),
      ...createWorkflowsSlice(...args),
      ...createHistorySlice(...args),
      ...createVersionsSlice(...args),
      ...createSimulationSlice(...args),
      ...createTestCasesSlice(...args),
    }),
    {
      name: 'flowcanvas',
      version: 2,
      storage: createJSONStorage(() => guardStorageWrites(localStorage)),
      // Saved in the domain shape, so stored data doesn't depend on React Flow internals. A
      // simulation and the undo history are only for the moment, so they aren't saved.
      partialize: (state): PersistedState => ({
        workflow: toWorkflow(state),
        otherWorkflows: state.otherWorkflows,
        versionsByWorkflowId: state.versionsByWorkflowId,
        testCasesByWorkflowId: state.testCasesByWorkflowId,
      }),
      migrate: (persisted) => ({ ...persistedV1Schema.parse(persisted), versionsByWorkflowId: {} }),
      // Saved data that doesn't match the schema is treated as corrupt. Throwing here (like a
      // JSON parse failure) skips hydration and reports the error to onRehydrateStorage.
      merge: (persisted, current) => {
        if (persisted === undefined) {
          return current;
        }
        const { workflow, ...savedLists } = persistedStateSchema.parse(persisted);
        return { ...current, ...fromWorkflow(workflow), ...savedLists };
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          showToast("Your saved workflow couldn't be read, so FlowCanvas started a new one.");
        }
      },
    },
  ),
);
