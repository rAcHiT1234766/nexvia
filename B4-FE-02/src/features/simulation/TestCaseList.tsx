import { Play, Save, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import type { TestCaseResult } from '@/domain/simulation/runTestCases';
import type { TestCase } from '@/domain/simulation/testCase';
import { TestResult } from '@/features/testSuite/TestResult';
import { useTestSuite } from '@/features/testSuite/testSuiteContext';
import { TestSuiteSummary } from '@/features/testSuite/TestSuiteSummary';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { SaveTestCaseDialog } from './SaveTestCaseDialog';
import { useTestCaseActions } from './useTestCaseActions';

// One shared empty list, so the selector returns the same value until test cases are saved.
const NO_TEST_CASES: TestCase[] = [];

interface TestCaseRowProps {
  testCase: TestCase;
  result: TestCaseResult | undefined;
  onRun: () => void;
  onDelete: () => void;
}

function TestCaseRow({ testCase, result, onRun, onDelete }: TestCaseRowProps) {
  return (
    <li className="flex items-start gap-1 py-1">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-neutral-800">{testCase.name}</p>
        {result && <TestResult result={result} />}
      </div>
      <IconButton label={`Run ${testCase.name}`} icon={Play} size="sm" onClick={onRun} />
      <IconButton
        label={`Delete ${testCase.name}`}
        icon={Trash2}
        tone="danger"
        size="sm"
        onClick={onDelete}
      />
    </li>
  );
}

interface TestCaseListProps {
  event: string;
  // Why the current event can't be saved, such as invalid JSON.
  saveBlockedReason: string | undefined;
}

export function TestCaseList({ event, saveBlockedReason }: TestCaseListProps) {
  const testCases = useWorkflowStore(
    (state) => state.testCasesByWorkflowId[state.meta.id] ?? NO_TEST_CASES,
  );
  const { sectionRef, runTestCase, confirmDelete } = useTestCaseActions();
  const { outcome } = useTestSuite();
  const [isSaving, setIsSaving] = useState(false);
  const headingId = useId();

  return (
    <section ref={sectionRef} tabIndex={-1} aria-labelledby={headingId} className="w-80 shrink-0">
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
            {testCases.map((testCase) => (
              <TestCaseRow
                key={testCase.id}
                testCase={testCase}
                result={outcome?.results.find((result) => result.testCase.id === testCase.id)}
                onRun={() => runTestCase(testCase)}
                onDelete={() => void confirmDelete(testCase)}
              />
            ))}
          </ul>
        </>
      )}
      {isSaving && <SaveTestCaseDialog event={event} onClose={() => setIsSaving(false)} />}
    </section>
  );
}
