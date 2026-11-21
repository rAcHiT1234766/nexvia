import { clsx } from 'clsx';

import type { CanvasChange } from './canvasComparisonContext';

const changeDisplay = {
  added: { label: 'Added', tag: 'bg-success-100 text-success-800', outline: 'outline-success-500' },
  changed: {
    label: 'Changed',
    tag: 'bg-warning-100 text-warning-900',
    outline: 'outline-warning-400',
  },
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
        'absolute -top-2.5 right-3 rounded-sm px-1.5 py-px text-2xs font-semibold',
        tag,
      )}
    >
      {label}
    </span>
  );
}
