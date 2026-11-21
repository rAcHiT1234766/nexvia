import { clsx } from 'clsx';

const baseClassName =
  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 aria-disabled:cursor-not-allowed aria-disabled:opacity-50';

const variantClassNames = {
  primary: 'bg-accent-600 text-white hover:bg-accent-700 aria-disabled:hover:bg-accent-600',
  secondary:
    'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 aria-disabled:hover:bg-white',
} as const;

export function buttonClassName(variant: keyof typeof variantClassNames): string {
  return clsx(baseClassName, variantClassNames[variant]);
}
