import { nodeDefinitions } from '@/domain/nodes/registry';
import { nodeKinds, type NodeKind } from '@/domain/types';
import { selectIsSimulating } from '@/store/simulationSlice';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { NodeIcon } from './NodeIcon';
import { nodeAppearance } from './nodeAppearance';
import { startPaletteDrag } from './paletteDrag';
import { useNodePlacement } from './useNodePlacement';

export function NodePalette() {
  const { addNodeAtViewportCenter } = useNodePlacement();
  const isSimulating = useWorkflowStore(selectIsSimulating);

  return (
    <section aria-labelledby="palette-heading">
      <h2
        id="palette-heading"
        className="px-1 pb-2 text-xs font-semibold tracking-wide text-neutral-500 uppercase"
      >
        Blocks
      </h2>
      <ul className="space-y-1.5">
        {nodeKinds.map((kind) => (
          <li key={kind}>
            <PaletteItem kind={kind} isDisabled={isSimulating} onAdd={addNodeAtViewportCenter} />
          </li>
        ))}
      </ul>
      <p className="px-1 pt-2 text-xs text-neutral-500">
        {isSimulating
          ? 'Exit the simulation to add blocks.'
          : 'Drag a block onto the canvas, or click it to add it in the middle of the view.'}
      </p>
    </section>
  );
}

interface PaletteItemProps {
  kind: NodeKind;
  isDisabled: boolean;
  onAdd: (kind: NodeKind) => void;
}

function PaletteItem({ kind, isDisabled, onAdd }: PaletteItemProps) {
  return (
    <button
      type="button"
      disabled={isDisabled}
      draggable={!isDisabled}
      onDragStart={(event) => startPaletteDrag(event, kind)}
      onClick={() => onAdd(kind)}
      className="flex w-full cursor-grab items-start gap-3 rounded-lg border border-neutral-200 bg-white p-2.5 text-left hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-accent-500 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-neutral-200 disabled:hover:bg-white"
    >
      <NodeIcon kind={kind} />
      <span>
        <span className="block text-sm font-medium text-neutral-900">
          {nodeDefinitions[kind].label}
        </span>
        <span className="block text-xs text-neutral-500">{nodeAppearance[kind].description}</span>
      </span>
    </button>
  );
}
