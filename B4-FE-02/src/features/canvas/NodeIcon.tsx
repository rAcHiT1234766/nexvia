import { clsx } from 'clsx';

import type { NodeKind } from '@/domain/types';

import { nodeAppearance } from './nodeAppearance';

export function NodeIcon({ kind }: { kind: NodeKind }) {
  const { icon: Icon, iconClassName } = nodeAppearance[kind];

  return (
    <span
      className={clsx('flex size-7 shrink-0 items-center justify-center rounded-md', iconClassName)}
    >
      <Icon className="size-4" aria-hidden />
    </span>
  );
}
