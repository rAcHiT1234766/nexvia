import { createContext, useContext } from 'react';

import type { Coverage } from '@/domain/simulation/measureCoverage';
import type { TestCaseResult } from '@/domain/simulation/runTestCases';

export interface TestOutcome {
  results: TestCaseResult[];
  coverage: Coverage;
}

export interface TestSuite {
  // Undefined while there are no test cases, or errors keep the workflow from running.
  outcome: TestOutcome | undefined;
}

// Run once by TestSuiteProvider and shared by the Simulation tab and the canvas.
export const TestSuiteContext = createContext<TestSuite | null>(null);

export function useTestSuite(): TestSuite {
  const suite = useContext(TestSuiteContext);
  if (suite === null) {
    throw new Error('useTestSuite must be used inside TestSuiteProvider.');
  }
  return suite;
}
