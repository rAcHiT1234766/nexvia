import { Panel } from '@xyflow/react';

import { Button } from '@/components/Button';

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
    <Panel position="top-center">
      <div className="flex items-center gap-3 rounded-full border border-neutral-200 bg-white py-1.5 pr-1.5 pl-4 text-sm text-neutral-700 shadow-sm">
        <span>
          Steps changed since v{version.number}: {summary || 'none'}
        </span>
        <Button variant="ghost" size="sm" onClick={hide} className="rounded-full">
          Hide
        </Button>
      </div>
    </Panel>
  );
}
