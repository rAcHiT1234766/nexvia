import { Badge } from '@/components/Badge';
import { NODE_TAG_CLASS_NAME } from '@/features/canvas/nodeAppearance';

import { useTestSuite } from './testSuiteContext';

export const UNTESTED_OUTLINE_CLASS_NAME =
  'outline-2 outline-offset-4 outline-dashed outline-warning-500';

export const useIsUntested = (nodeId: string) =>
  useTestSuite().untested?.nodeIds.has(nodeId) ?? false;

// Sits on the node's top edge, like the change tags, so it doesn't rely on the outline alone.
export function UntestedTag() {
  return (
    <Badge size="sm" tone="warning" className={NODE_TAG_CLASS_NAME}>
      Untested
    </Badge>
  );
}
