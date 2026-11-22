import type { StateCreator } from 'zustand';

import type { RunEnd, TestCase } from '@/domain/simulation/testCase';
import { createId } from '@/lib/ids';

import type { WorkflowStore } from './useWorkflowStore';

export interface TestCasesSlice {
  // Kept by workflow id, like versions, so they come back when the workflow is loaded again.
  testCasesByWorkflowId: Record<string, TestCase[]>;
  // Saving under a name that is already used replaces that test case's event but keeps its
  // expected result, so the test shows whether the new event still ends the same way.
  saveTestCase: (name: string, event: string) => void;
  // Records where the test case's run ends as the result it should keep giving.
  expectResult: (testCaseId: string, expected: RunEnd) => void;
  deleteTestCase: (testCaseId: string) => void;
}

export const createTestCasesSlice: StateCreator<
  WorkflowStore,
  [['zustand/persist', unknown]],
  [],
  TestCasesSlice
> = (set, get) => {
  const updateTestCases = (update: (testCases: TestCase[]) => TestCase[]) => {
    const workflowId = get().meta.id;
    set((state) => ({
      testCasesByWorkflowId: {
        ...state.testCasesByWorkflowId,
        [workflowId]: update(state.testCasesByWorkflowId[workflowId] ?? []),
      },
    }));
  };

  return {
    testCasesByWorkflowId: {},

    saveTestCase: (name, event) => {
      const trimmedName = name.trim();
      updateTestCases((testCases) =>
        testCases.some((testCase) => testCase.name === trimmedName)
          ? testCases.map((testCase) =>
              testCase.name === trimmedName ? { ...testCase, event } : testCase,
            )
          : [...testCases, { id: createId('t'), name: trimmedName, event }],
      );
    },

    expectResult: (testCaseId, expected) =>
      updateTestCases((testCases) =>
        testCases.map((testCase) =>
          testCase.id === testCaseId ? { ...testCase, expected } : testCase,
        ),
      ),

    deleteTestCase: (testCaseId) =>
      updateTestCases((testCases) => testCases.filter((testCase) => testCase.id !== testCaseId)),
  };
};
