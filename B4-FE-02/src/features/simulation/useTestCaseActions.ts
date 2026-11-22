import type { TestCase } from '@/domain/simulation/testCase';
import { confirmAction } from '@/lib/confirm';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { useStartSimulation } from './useStartSimulation';

export function useTestCaseActions() {
  const deleteTestCase = useWorkflowStore((state) => state.deleteTestCase);
  const setMockEventDraft = useWorkflowStore((state) => state.setMockEventDraft);
  const { startSimulation } = useStartSimulation();

  return {
    runTestCase: (testCase: TestCase) => {
      setMockEventDraft(testCase.event);
      startSimulation();
    },
    confirmDelete: async (testCase: TestCase) => {
      const isConfirmed = await confirmAction({
        title: `Delete "${testCase.name}"?`,
        message: "The saved test case can't be brought back.",
        confirmLabel: 'Delete test case',
      });
      if (isConfirmed) {
        deleteTestCase(testCase.id);
        showToast(`Deleted the test case ${testCase.name}.`);
      }
    },
  };
}
