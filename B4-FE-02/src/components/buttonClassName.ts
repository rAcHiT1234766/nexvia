import { clsx } from 'clsx';

const baseClassName =
  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 aria-disabled:cursor-not-allowed aria-disabled:opacity-50';

const variantClassNames = {
  primary: 'bg-sky-600 text-white hover:bg-sky-700 aria-disabled:hover:bg-sky-600',
  secondary:
    'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 aria-disabled:hover:bg-white',
} as const;

export function buttonClassName(variant: keyof typeof variantClassNames): string {
  return clsx(baseClassName, variantClassNames[variant]);
}
