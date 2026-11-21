import { clsx } from 'clsx';

import { Badge, type BadgeTone } from '@/components/Badge';

import { NODE_TAG_CLASS_NAME } from '@/features/canvas/nodeAppearance';

import type { CanvasChange } from './canvasComparisonContext';

const changeDisplay = {
  added: { label: 'Added', tone: 'success', outline: 'outline-success-500' },
  changed: { label: 'Changed', tone: 'warning', outline: 'outline-warning-500' },
} as const satisfies Record<CanvasChange, { label: string; tone: BadgeTone; outline: string }>;

export function changeOutlineClassName(change: CanvasChange): string {
  return clsx('outline-2 outline-offset-4', changeDisplay[change].outline);
}

// Sits on the node's top edge and names the change, so it doesn't rely on the outline colour.
export function ChangeTag({ change }: { change: CanvasChange }) {
  const { label, tone } = changeDisplay[change];
  return (
    <Badge size="sm" tone={tone} className={NODE_TAG_CLASS_NAME}>
      {label}
    </Badge>
  );
}
