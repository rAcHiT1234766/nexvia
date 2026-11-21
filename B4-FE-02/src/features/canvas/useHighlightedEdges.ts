import { useMemo } from 'react';

import type { Severity } from '@/domain/validation/issues';
import { useValidation } from '@/features/validation/validationContext';
import type { FlowEdge } from '@/store/workflowMapping';

import { highlightEdge } from './highlightEdge';

// Tailwind's red-500 and amber-500.
const strokeBySeverity = { error: '#ef4444', warning: '#f59e0b' } as const satisfies Record<
  Severity,
  string
>;

// Edges that are part of a problem, such as a loop, are drawn in the problem's colour.
export function useHighlightedEdges(edges: FlowEdge[]): FlowEdge[] {
  const { byEdgeId } = useValidation();

  return useMemo(
    () =>
      edges.map((edge) => {
        const severity = byEdgeId.get(edge.id)?.[0]?.severity;
        return severity ? highlightEdge(edge, strokeBySeverity[severity]) : edge;
      }),
    [edges, byEdgeId],
  );
}
