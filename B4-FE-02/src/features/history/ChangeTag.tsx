import { clsx } from 'clsx';

import type { CanvasChange } from './canvasComparisonContext';

const changeDisplay = {
  added: { label: 'Added', tag: 'bg-emerald-100 text-emerald-800', outline: 'outline-emerald-500' },
  changed: { label: 'Changed', tag: 'bg-amber-100 text-amber-900', outline: 'outline-amber-400' },
} as const satisfies Record<CanvasChange, { label: string; tag: string; outline: string }>;

export function changeOutlineClassName(change: CanvasChange): string {
  return clsx('outline-2 outline-offset-4', changeDisplay[change].outline);
}

// Sits on the node's top edge and names the change, so it doesn't rely on the outline colour.
export function ChangeTag({ change }: { change: CanvasChange }) {
  const { label, tag } = changeDisplay[change];
  return (
    <span
      className={clsx(
        'absolute -top-2.5 right-3 rounded px-1.5 py-px text-[10px] font-semibold',
        tag,
      )}
    >
      {label}
    </span>
  );
}
