import { useMemo } from 'react';

import { highlightEdge } from '@/features/canvas/highlightEdge';
import type { FlowEdge } from '@/store/workflowMapping';

import { useTestSuite } from './testSuiteContext';

const UNTESTED_STROKE = 'var(--color-warning-500)';

// Paths no test takes are dashed, so they stand apart from edges marked by validation.
export function useUntestedEdges(edges: FlowEdge[]): FlowEdge[] {
  const { untested } = useTestSuite();

  return useMemo(() => {
    if (!untested) {
      return edges;
    }
    return edges.map((edge) => {
      if (!untested.edgeIds.has(edge.id)) {
        return edge;
      }
      const highlighted = highlightEdge(edge, UNTESTED_STROKE);
      return { ...highlighted, style: { ...highlighted.style, strokeDasharray: '6 4' } };
    });
  }, [edges, untested]);
}
