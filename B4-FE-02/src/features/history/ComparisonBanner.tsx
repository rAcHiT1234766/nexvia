import { CanvasBanner } from '@/features/canvas/CanvasBanner';

import { useCanvasComparison } from './canvasComparisonContext';

export function ComparisonBanner() {
  const { version, changeById, removedNodes, hide } = useCanvasComparison();
  if (!version) {
    return null;
  }

  const changes = [...changeById.values()];
  const counts = [
    [changes.filter((change) => change === 'added').length, 'added'],
    [changes.filter((change) => change === 'changed').length, 'changed'],
    [removedNodes.length, 'removed'],
  ] as const;
  const summary = counts
    .filter(([count]) => count > 0)
    .map(([count, label]) => `${count} ${label}`)
    .join(', ');

  return (
    <CanvasBanner onHide={hide}>
      Steps changed since v{version.number}: {summary || 'none'}
    </CanvasBanner>
  );
}
