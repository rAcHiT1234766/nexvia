import { clsx } from 'clsx';
import { Minus, Move, PenLine, Plus, type LucideIcon } from 'lucide-react';

import type { DiffLine, DiffLineKind } from '@/domain/versioning/describeDiff';

// Each line starts with "Added", "Removed" and so on, so the icons are decoration.
const kindDisplay = {
  added: { icon: Plus, className: 'text-success-600' },
  removed: { icon: Minus, className: 'text-danger-600' },
  changed: { icon: PenLine, className: 'text-warning-600' },
  moved: { icon: Move, className: 'text-neutral-500' },
} as const satisfies Record<DiffLineKind, { icon: LucideIcon; className: string }>;

export function DiffSummary({ lines }: { lines: DiffLine[] }) {
  if (lines.length === 0) {
    return <p className="text-sm text-neutral-600">No differences.</p>;
  }
  return (
    <ul className="space-y-1">
      {lines.map(({ kind, text }, index) => {
        const { icon: Icon, className } = kindDisplay[kind];
        return (
          <li key={`${index}-${text}`} className="flex items-start gap-2 text-sm text-neutral-800">
            <Icon className={clsx('mt-0.5 size-4 shrink-0', className)} aria-hidden />
            {text}
          </li>
        );
      })}
    </ul>
  );
}
