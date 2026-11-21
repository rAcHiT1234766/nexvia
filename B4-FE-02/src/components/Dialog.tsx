import { clsx } from 'clsx';
import { useEffect, useId, useRef, type ReactNode } from 'react';

import { buttonClassName } from './buttonClassName';

interface DialogProps {
  title: string;
  description?: ReactNode;
  size?: 'small' | 'large';
  // Shown before the close button, such as a form's submit button.
  actions?: ReactNode;
  closeLabel?: string;
  onClose: () => void;
  children: ReactNode;
}

const sizeClassNames = {
  small: 'w-[min(28rem,calc(100vw-2rem))]',
  large: 'w-[min(56rem,calc(100vw-2rem))]',
} as const;

// A native modal dialog: the browser traps focus, closes it on Escape and restores focus after.
export function Dialog({
  title,
  description,
  size = 'large',
  actions,
  closeLabel = 'Close',
  onClose,
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // React's development mode runs effects twice, and a second showModal would throw.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className={clsx(
        'm-auto rounded-lg bg-white p-5 shadow-xl backdrop:bg-neutral-900/40',
        sizeClassNames[size],
      )}
    >
      <div className="space-y-4">
        <header className="space-y-1">
          <h2 id={titleId} className="text-base font-semibold text-neutral-900">
            {title}
          </h2>
          {description && <p className="text-sm text-neutral-600">{description}</p>}
        </header>
        {children}
        <footer className="flex justify-end gap-2">
          {actions}
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className={buttonClassName('secondary')}
          >
            {closeLabel}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
