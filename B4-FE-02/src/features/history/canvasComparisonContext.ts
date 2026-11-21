import { createContext, useContext } from 'react';

import type { WorkflowNode } from '@/domain/types';
import type { WorkflowVersion } from '@/domain/versioning/version';

export type CanvasChange = 'added' | 'changed';

export interface CanvasComparison {
  // The version the canvas is compared with, or undefined when no changes are shown.
  version: WorkflowVersion | undefined;
  changeById: ReadonlyMap<string, CanvasChange>;
  removedNodes: readonly WorkflowNode[];
  show: (versionId: string) => void;
  hide: () => void;
}

export const CanvasComparisonContext = createContext<CanvasComparison | null>(null);

export function useCanvasComparison(): CanvasComparison {
  const comparison = useContext(CanvasComparisonContext);
  if (comparison === null) {
    throw new Error('useCanvasComparison must be used inside CanvasComparisonProvider.');
  }
  return comparison;
}
