import { Play, Save, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';

import type { TestCase } from '@/domain/simulation/testCase';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { SaveTestCaseDialog } from './SaveTestCaseDialog';
import { useStartSimulation } from './useStartSimulation';

// One shared empty list, so the selector returns the same value until test cases are saved.
const NO_TEST_CASES: TestCase[] = [];

const rowButtonClassName =
  'inline-flex size-7 shrink-0 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-accent-500';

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
  const [isSaving, setIsSaving] = useState(false);
  const headingId = useId();

  const runTestCase = (testCase: TestCase) => {
    setMockEventDraft(testCase.event);
    startSimulation();
  };

  return (
    <section aria-labelledby={headingId} className="w-72 shrink-0">
      <div className="flex items-center justify-between">
        <h3 id={headingId} className="text-xs font-semibold text-neutral-700">
          Saved test cases
        </h3>
        <button
          type="button"
          aria-disabled={saveBlockedReason !== undefined}
          title={saveBlockedReason}
          onClick={() => (saveBlockedReason ? showToast(saveBlockedReason) : setIsSaving(true))}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-accent-700 hover:bg-accent-50 focus-visible:outline-2 focus-visible:outline-accent-500 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        >
          <Save className="size-3.5" aria-hidden />
          Save current event
        </button>
      </div>
      {testCases.length === 0 ? (
        <p className="mt-1 text-xs text-neutral-500">Save a mock event to run it again later.</p>
      ) : (
        <ul className="mt-1 divide-y divide-neutral-100">
          {testCases.map((testCase) => (
            <li key={testCase.id} className="flex items-center gap-1 py-0.5">
              <span className="min-w-0 flex-1 truncate text-sm text-neutral-800">
                {testCase.name}
              </span>
              <button
                type="button"
                title={`Run ${testCase.name}`}
                onClick={() => runTestCase(testCase)}
                className={rowButtonClassName}
              >
                <Play className="size-4" aria-hidden />
                <span className="sr-only">Run {testCase.name}</span>
              </button>
              <button
                type="button"
                title={`Delete ${testCase.name}`}
                onClick={() => deleteTestCase(testCase.id)}
                className={rowButtonClassName}
              >
                <Trash2 className="size-4" aria-hidden />
                <span className="sr-only">Delete {testCase.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {isSaving && <SaveTestCaseDialog event={event} onClose={() => setIsSaving(false)} />}
    </section>
  );
}
