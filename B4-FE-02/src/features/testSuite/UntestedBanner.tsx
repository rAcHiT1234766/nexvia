import { CanvasBanner } from '@/features/canvas/CanvasBanner';
import { formatCount } from '@/lib/formatCount';

import { useTestSuite } from './testSuiteContext';

export function UntestedBanner() {
  const { untested, showUntested } = useTestSuite();
  if (!untested) {
    return null;
  }

  const parts = [
    untested.edgeIds.size > 0 && formatCount(untested.edgeIds.size, 'path'),
    untested.nodeIds.size > 0 && formatCount(untested.nodeIds.size, 'step'),
  ].filter(Boolean);
  return (
    <CanvasBanner onHide={() => showUntested(false)}>
      {parts.length > 0
        ? `No test reaches ${parts.join(' and ')}`
        : 'Every path and step is tested'}
    </CanvasBanner>
  );
}
