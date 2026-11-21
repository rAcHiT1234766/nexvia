import { MarkerType } from '@xyflow/react';
import { useMemo } from 'react';

import type { Severity } from '@/domain/validation/issues';
import { useValidation } from '@/features/validation/validationContext';
import type { FlowEdge } from '@/store/workflowMapping';

// Tailwind's red-500 and amber-500. Edges are SVG, so the colour is set on the path directly.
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
        if (!severity) {
          return edge;
        }
        const color = strokeBySeverity[severity];
        return {
          ...edge,
          style: { stroke: color, strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color },
        };
      }),
    [edges, byEdgeId],
  );
}
