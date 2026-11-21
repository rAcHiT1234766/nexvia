import { clsx } from 'clsx';
import type { LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

const toneClassNames = {
  neutral: 'bg-neutral-100 text-neutral-700 ring-neutral-500/20',
  accent: 'bg-accent-50 text-accent-700 ring-accent-600/25',
  success: 'bg-success-50 text-success-700 ring-success-600/25',
  warning: 'bg-warning-50 text-warning-800 ring-warning-600/30',
  danger: 'bg-danger-50 text-danger-700 ring-danger-600/25',
} as const;

const sizeClassNames = {
  sm: { badge: 'gap-0.5 px-1.5 py-px text-2xs', icon: 'size-3' },
  md: { badge: 'gap-1 px-2 py-0.5 text-xs', icon: 'size-3.5' },
} as const;

export type BadgeTone = keyof typeof toneClassNames;

interface BadgeProps extends ComponentProps<'span'> {
  tone?: BadgeTone;
  size?: keyof typeof sizeClassNames;
  icon?: LucideIcon;
}

export function Badge({
  tone = 'neutral',
  size = 'md',
  icon: Icon,
  className,
  children,
  ...spanProps
}: BadgeProps) {
  const sizes = sizeClassNames[size];
  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center rounded-full font-semibold whitespace-nowrap ring-1 ring-inset',
        sizes.badge,
        toneClassNames[tone],
        className,
      )}
      {...spanProps}
    >
      {Icon && <Icon className={sizes.icon} aria-hidden />}
      {children}
    </span>
  );
}
