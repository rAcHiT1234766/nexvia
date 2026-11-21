import { nodeDefinitions } from '@/domain/nodes/registry';
import { nodeKinds, type NodeKind } from '@/domain/types';

import { NodeIcon } from './NodeIcon';
import { nodeAppearance } from './nodeAppearance';
import { startPaletteDrag } from './paletteDrag';
import { useNodePlacement } from './useNodePlacement';

export function NodePalette() {
  const { addNodeAtViewportCenter } = useNodePlacement();

  return (
    <section aria-labelledby="palette-heading">
      <h2
        id="palette-heading"
        className="px-1 pb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase"
      >
        Blocks
      </h2>
      <ul className="space-y-1.5">
        {nodeKinds.map((kind) => (
          <li key={kind}>
            <PaletteItem kind={kind} onAdd={addNodeAtViewportCenter} />
          </li>
        ))}
      </ul>
      <p className="px-1 pt-2 text-xs text-slate-500">
        Drag a block onto the canvas, or click it to add it in the middle of the view.
      </p>
    </section>
  );
}

function PaletteItem({ kind, onAdd }: { kind: NodeKind; onAdd: (kind: NodeKind) => void }) {
  return (
    <button
      type="button"
      draggable
      onDragStart={(event) => startPaletteDrag(event, kind)}
      onClick={() => onAdd(kind)}
      className="flex w-full cursor-grab items-start gap-3 rounded-lg border border-slate-200 bg-white p-2.5 text-left hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-500 active:cursor-grabbing"
    >
      <NodeIcon kind={kind} />
      <span>
        <span className="block text-sm font-medium text-slate-900">
          {nodeDefinitions[kind].label}
        </span>
        <span className="block text-xs text-slate-500">{nodeAppearance[kind].description}</span>
      </span>
    </button>
  );
}
