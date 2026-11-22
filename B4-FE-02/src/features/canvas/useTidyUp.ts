import { layoutWorkflow, type Size } from '@/domain/layout';
import type { Position } from '@/domain/types';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { toWorkflow, type FlowNode } from '@/store/workflowMapping';

import { useFitWorkflow } from './useFitWorkflow';

const MOVE_DURATION_MS = 300;

function measuredSizes(nodes: FlowNode[]): Map<string, Size> {
  return new Map(
    nodes.flatMap(({ id, measured }) =>
      measured?.width && measured.height
        ? [[id, { width: measured.width, height: measured.height }] as const]
        : [],
    ),
  );
}

const easeOut = (progress: number) => 1 - (1 - progress) ** 3;

function between(start: Position, end: Position, progress: number): Position {
  return { x: start.x + (end.x - start.x) * progress, y: start.y + (end.y - start.y) * progress };
}

// Moves every step to its place in a tidy layout. The steps glide there, so it's easy to follow
// where each one went, unless the user prefers reduced motion.
export function useTidyUp() {
  const moveNodes = useWorkflowStore((state) => state.moveNodes);
  const fitWorkflow = useFitWorkflow();

  return () => {
    const { nodes, edges, meta } = useWorkflowStore.getState();
    const targets = layoutWorkflow(toWorkflow({ nodes, edges, meta }), measuredSizes(nodes));
    const starts = new Map(nodes.map((node) => [node.id, node.position]));
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 0
      : MOVE_DURATION_MS;
    const startedAt = performance.now();
    let placed = starts;

    // Anything else that moves the steps, such as undo or a drag, takes over from the glide.
    // Selecting a step keeps its position object, so it doesn't count.
    const isStillGliding = () =>
      useWorkflowStore.getState().nodes.every((node) => placed.get(node.id) === node.position);

    const glide = (now: number) => {
      if (!isStillGliding()) {
        return;
      }
      const progress = duration > 0 ? easeOut(Math.min((now - startedAt) / duration, 1)) : 1;
      placed =
        progress === 1
          ? targets
          : new Map(
              [...targets].map(([id, end]) => [id, between(starts.get(id) ?? end, end, progress)]),
            );
      moveNodes(placed);
      if (progress < 1) {
        requestAnimationFrame(glide);
      } else {
        fitWorkflow();
      }
    };
    glide(startedAt);
  };
}
