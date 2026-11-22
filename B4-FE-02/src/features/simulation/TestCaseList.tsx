import { Play, Save, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import type { TestCase } from '@/domain/simulation/testCase';
import { TestResult } from '@/features/testing/TestResult';
import { useTestSuite } from '@/features/testing/testSuiteContext';
import { TestSuiteSummary } from '@/features/testing/TestSuiteSummary';
import { confirmAction } from '@/lib/confirm';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { SaveTestCaseDialog } from './SaveTestCaseDialog';
import { useStartSimulation } from './useStartSimulation';

// One shared empty list, so the selector returns the same value until test cases are saved.
const NO_TEST_CASES: TestCase[] = [];

interface TestCaseListProps {
  event: string;
  // Why the current event can't be saved, such as invalid JSON.
  saveBlockedReason: string | undefined;
}

export function TestCaseList({ event, saveBlockedReason }: TestCaseListProps) {
  const testCases = useWorkflowStore(
    (state) => state.testCasesByWorkflowId[state.meta.id] ?? NO_TEST_CASES,
  );
  const deleteTestCase = useWorkflowStore((state) => state.deleteTestCase);
  const setMockEventDraft = useWorkflowStore((state) => state.setMockEventDraft);
  const { startSimulation } = useStartSimulation();
  const { outcome } = useTestSuite();
  const [isSaving, setIsSaving] = useState(false);
  const headingId = useId();

  const handleDelete = async (testCase: TestCase) => {
    const isConfirmed = await confirmAction({
      title: `Delete "${testCase.name}"?`,
      message: "The saved test case can't be brought back.",
      confirmLabel: 'Delete test case',
    });
    if (isConfirmed) {
      deleteTestCase(testCase.id);
      showToast(`Deleted the test case ${testCase.name}.`);
    }
  };

  const runTestCase = (testCase: TestCase) => {
    setMockEventDraft(testCase.event);
    startSimulation();
  };

  return (
    <section aria-labelledby={headingId} className="w-80 shrink-0">
      <div className="flex items-center justify-between">
        <h3 id={headingId} className="text-xs font-semibold text-neutral-700">
          Saved test cases
        </h3>
        <Button
          variant="ghost"
          size="sm"
          icon={Save}
          blockedReason={saveBlockedReason}
          onClick={() => (saveBlockedReason ? showToast(saveBlockedReason) : setIsSaving(true))}
        >
          Save current event
        </Button>
      </div>
      {testCases.length === 0 ? (
        <p className="mt-1 text-xs text-neutral-500">Save a mock event to run it again later.</p>
      ) : (
        <>
          <TestSuiteSummary />
          <ul className="mt-1 divide-y divide-neutral-100">
            {testCases.map((testCase) => {
              const result = outcome?.results.find(
                (candidate) => candidate.testCase.id === testCase.id,
              );
              return (
                <li key={testCase.id} className="flex items-start gap-1 py-1">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-neutral-800">{testCase.name}</p>
                    {result && <TestResult result={result} />}
                  </div>
                  <IconButton
                    label={`Run ${testCase.name}`}
                    icon={Play}
                    size="sm"
                    onClick={() => runTestCase(testCase)}
                  />
                  <IconButton
                    label={`Delete ${testCase.name}`}
                    icon={Trash2}
                    tone="danger"
                    size="sm"
                    onClick={() => void handleDelete(testCase)}
                  />
                </li>
              );
            })}
          </ul>
        </>
      )}
      {isSaving && <SaveTestCaseDialog event={event} onClose={() => setIsSaving(false)} />}
    </section>
  );
}
