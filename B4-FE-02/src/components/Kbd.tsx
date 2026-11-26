import type { ReactNode } from 'react';

// Takes its colour from the text around it, so it reads on light panels and dark tooltips alike.
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded-sm border border-current/30 px-1 font-sans text-2xs font-medium">
      {children}
    </kbd>
  );
}
