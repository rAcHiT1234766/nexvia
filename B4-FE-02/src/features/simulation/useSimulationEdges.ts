import { useMemo } from 'react';

import { traversedEdgeIdsAt } from '@/domain/simulation/progress';
import { highlightEdge } from '@/features/canvas/highlightEdge';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import type { FlowEdge } from '@/store/workflowMapping';

// Tailwind's sky-500, the colour of the step on show.
const TRAVERSED_STROKE = '#0ea5e9';

// The edges a run has followed so far are drawn in colour, with React Flow's moving dashes.
export function useSimulationEdges(edges: FlowEdge[]): FlowEdge[] {
  const run = useWorkflowStore((state) => state.run);
  const cursor = useWorkflowStore((state) => state.cursor);

  return useMemo(() => {
    if (!run) {
      return edges;
    }
    const traversedIds = traversedEdgeIdsAt(run, cursor);
    return edges.map((edge) =>
      traversedIds.has(edge.id)
        ? { ...highlightEdge(edge, TRAVERSED_STROKE), animated: true }
        : edge,
    );
  }, [edges, run, cursor]);
}
