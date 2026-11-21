import { clsx } from 'clsx';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

const toneClassNames = {
  neutral: 'bg-neutral-100 text-neutral-500',
  success: 'bg-success-50 text-success-700',
  danger: 'bg-danger-50 text-danger-700',
} as const;

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  tone?: keyof typeof toneClassNames;
  // Actions, such as buttons that fill the empty space.
  children?: ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  tone = 'neutral',
  children,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-6 py-6 text-center">
      <span
        className={clsx(
          'flex size-9 items-center justify-center rounded-full',
          toneClassNames[tone],
        )}
      >
        <Icon className="size-4.5" aria-hidden />
      </span>
      <p className="mt-2.5 text-sm font-medium text-neutral-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-neutral-600">{description}</p>}
      {children && <div className="mt-4 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
