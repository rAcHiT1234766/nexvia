import { useMemo, useState, type ReactNode } from 'react';

import { useCanvasComparison } from '@/features/history/canvasComparisonContext';
import { selectIsSimulating } from '@/store/simulationSlice';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { TestSuiteContext, type UntestedParts } from './testSuiteContext';
import { useTestOutcome } from './useTestOutcome';

export function TestSuiteProvider({ children }: { children: ReactNode }) {
  const outcome = useTestOutcome();
  const { version, hide: hideComparison } = useCanvasComparison();
  const isSimulating = useWorkflowStore(selectIsSimulating);
  const [isShowingUntested, setShowingUntested] = useState(false);
  // A comparison or a run takes over the canvas; the untested parts come back after it.
  const isVisible = isShowingUntested && !version && !isSimulating;

  const untested = useMemo<UntestedParts | undefined>(
    () =>
      isVisible && outcome
        ? {
            nodeIds: new Set(outcome.coverage.untestedNodeIds),
            edgeIds: new Set(outcome.coverage.untestedEdgeIds),
          }
        : undefined,
    [isVisible, outcome],
  );

  const suite = useMemo(
    () => ({
      outcome,
      untested,
      showUntested: (isShowing: boolean) => {
        if (isShowing) {
          hideComparison();
        }
        setShowingUntested(isShowing);
      },
    }),
    [outcome, untested, hideComparison],
  );
  return <TestSuiteContext value={suite}>{children}</TestSuiteContext>;
}
