import { useMemo, type ReactNode } from 'react';

import { TestSuiteContext } from './testSuiteContext';
import { useTestOutcome } from './useTestOutcome';

export function TestSuiteProvider({ children }: { children: ReactNode }) {
  const outcome = useTestOutcome();

  const suite = useMemo(() => ({ outcome }), [outcome]);
  return <TestSuiteContext value={suite}>{children}</TestSuiteContext>;
}
