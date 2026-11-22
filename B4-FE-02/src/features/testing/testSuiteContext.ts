import { createContext, useContext } from 'react';

import type { Coverage } from '@/domain/simulation/measureCoverage';
import type { TestCaseResult } from '@/domain/simulation/runTestCases';

export interface TestOutcome {
  results: TestCaseResult[];
  coverage: Coverage;
}

export interface UntestedParts {
  nodeIds: ReadonlySet<string>;
  edgeIds: ReadonlySet<string>;
}

export interface TestSuite {
  // Undefined while there are no test cases, or errors keep the workflow from running.
  outcome: TestOutcome | undefined;
  // What the canvas marks as untested, or undefined when it isn't showing them.
  untested: UntestedParts | undefined;
  showUntested: (isShowing: boolean) => void;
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
