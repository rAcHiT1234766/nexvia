import type { DragEvent } from 'react';

import { isNodeKind, type NodeKind } from '@/domain/types';

const PALETTE_DRAG_TYPE = 'application/flowcanvas';

export function startPaletteDrag(event: DragEvent, kind: NodeKind) {
  event.dataTransfer.setData(PALETTE_DRAG_TYPE, kind);
  event.dataTransfer.effectAllowed = 'move';
}

// The browser only allows a drop if dragover is cancelled, so do that for palette drags only.
export function allowPaletteDrop(event: DragEvent) {
  if (event.dataTransfer.types.includes(PALETTE_DRAG_TYPE)) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }
}

export function readPaletteDrop(event: DragEvent): NodeKind | null {
  const kind = event.dataTransfer.getData(PALETTE_DRAG_TYPE);
  return isNodeKind(kind) ? kind : null;
}
