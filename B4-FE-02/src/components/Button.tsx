import { clsx } from 'clsx';
import type { LucideIcon } from 'lucide-react';
import { useId, type ComponentProps } from 'react';

import { Tooltip, useTooltip } from './Tooltip';

const variantClassNames = {
  primary:
    'bg-accent-700 text-white shadow-sm hover:bg-accent-800 aria-disabled:hover:bg-accent-700',
  secondary:
    'border border-neutral-300 bg-white text-neutral-800 shadow-sm hover:border-neutral-400 hover:bg-neutral-50 aria-disabled:hover:border-neutral-300 aria-disabled:hover:bg-white',
  ghost: 'text-accent-700 hover:bg-accent-50 aria-disabled:hover:bg-transparent',
  danger:
    'bg-danger-600 text-white shadow-sm hover:bg-danger-700 aria-disabled:hover:bg-danger-600',
} as const;

const sizeClassNames = {
  sm: { button: 'h-7 gap-1 px-2 text-xs', icon: 'size-3.5' },
  md: { button: 'h-8 gap-1.5 px-3 text-sm', icon: 'size-4' },
} as const;

export type ButtonVariant = keyof typeof variantClassNames;

interface ButtonProps extends Omit<ComponentProps<'button'>, 'disabled'> {
  variant?: ButtonVariant;
  size?: keyof typeof sizeClassNames;
  icon?: LucideIcon;
  // Why the button can't be used yet, shown as a tooltip. The button stays focusable and its
  // click handler still runs, so it can explain with a toast.
  blockedReason?: string;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  blockedReason,
  type = 'button',
  className,
  children,
  ...buttonProps
}: ButtonProps) {
  const { anchor, triggerProps } = useTooltip();
  const reasonId = useId();
  const sizes = sizeClassNames[size];

  return (
    <>
      <button
        type={type}
        aria-disabled={blockedReason !== undefined || undefined}
        aria-describedby={blockedReason && reasonId}
        className={clsx(
          'inline-flex shrink-0 items-center justify-center rounded-md font-medium whitespace-nowrap transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
          sizes.button,
          variantClassNames[variant],
          className,
        )}
        {...triggerProps}
        {...buttonProps}
      >
        {Icon && <Icon className={sizes.icon} aria-hidden />}
        {children}
      </button>
      {blockedReason && (
        <span id={reasonId} hidden>
          {blockedReason}
        </span>
      )}
      <Tooltip anchor={anchor}>{blockedReason}</Tooltip>
    </>
  );
}
