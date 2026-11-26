import { MarkerType } from '@xyflow/react';

import type { FlowEdge } from '@/store/workflowMapping';

// Edges are SVG, so the colour (a theme variable) is set on the path and its arrow directly.
export function highlightEdge(edge: FlowEdge, color: string): FlowEdge {
  return {
    ...edge,
    style: { stroke: color, strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color },
  };
}
