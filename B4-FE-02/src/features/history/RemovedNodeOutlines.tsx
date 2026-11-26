import { ViewportPortal } from '@xyflow/react';

import { NODE_WIDTH } from '@/features/canvas/nodeAppearance';

import { useCanvasComparison } from './canvasComparisonContext';

// Drawn where the removed steps used to be. They aren't React Flow nodes, so they can't be
// selected, moved or connected.
export function RemovedNodeOutlines() {
  const { removedNodes } = useCanvasComparison();

  return (
    <ViewportPortal>
      {removedNodes.map(({ id, name, position }) => (
        <div
          key={id}
          style={{
            width: NODE_WIDTH,
            transform: `translate(${position.x}px, ${position.y}px)`,
          }}
          className="pointer-events-none absolute rounded-lg border-2 border-dashed border-danger-300 bg-danger-50/60 px-3 py-2.5"
        >
          <p className="text-2xs font-semibold tracking-wide text-danger-700 uppercase">Removed</p>
          <p className="truncate text-sm font-medium text-danger-800 line-through">{name}</p>
        </div>
      ))}
    </ViewportPortal>
  );
}
