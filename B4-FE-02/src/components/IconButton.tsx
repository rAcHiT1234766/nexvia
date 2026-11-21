import { clsx } from 'clsx';
import type { LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Kbd } from './Kbd';
import { Tooltip, useTooltip } from './Tooltip';

const toneClassNames = {
  neutral: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900',
  danger: 'text-neutral-500 hover:bg-danger-50 hover:text-danger-700',
} as const;

const sizeClassNames = { sm: 'size-7', md: 'size-8' } as const;

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  // The button's name for screen readers, also shown as its tooltip.
  label: string;
  // A keyboard shortcut for the same action, named in the tooltip.
  shortcut?: string;
  icon: LucideIcon;
  tone?: keyof typeof toneClassNames;
  size?: keyof typeof sizeClassNames;
}

export function IconButton({
  label,
  shortcut,
  icon: Icon,
  tone = 'neutral',
  size = 'md',
  type = 'button',
  className,
  ...buttonProps
}: IconButtonProps) {
  const { anchor, triggerProps } = useTooltip();

  return (
    <>
      <button
        type={type}
        className={clsx(
          'inline-flex shrink-0 items-center justify-center rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent aria-pressed:bg-accent-50 aria-pressed:text-accent-700',
          sizeClassNames[size],
          toneClassNames[tone],
          className,
        )}
        {...triggerProps}
        {...buttonProps}
      >
        <Icon className="size-4" aria-hidden />
        <span className="sr-only">{label}</span>
      </button>
      <Tooltip anchor={anchor}>
        <span className="flex items-center gap-1.5">
          {label}
          {shortcut && <Kbd>{shortcut}</Kbd>}
        </span>
      </Tooltip>
    </>
  );
}
