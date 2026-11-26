import { clsx } from 'clsx';
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

import { Button } from './Button';

interface DialogProps {
  title: string;
  description?: ReactNode;
  size?: 'small' | 'large';
  // Shown after the close button, such as a form's submit button.
  actions?: ReactNode;
  closeLabel?: string;
  onClose: () => void;
  children?: ReactNode;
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
  const descriptionId = useId();

  // Closing on unmount puts focus back on what opened the dialog, even when it goes away without
  // being closed, such as after a form is submitted. A layout effect, so the dialog is still in
  // the page when it closes.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  // The close event arrives after the fact, so one from unmounting, or from React's development
  // remount that opens the dialog again, mustn't count as the user closing it.
  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog?.isConnected && !dialog.open) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={handleClose}
      className={clsx(
        'm-auto rounded-xl bg-white p-6 shadow-xl transition-[opacity,scale] duration-200 backdrop:bg-neutral-900/40 starting:scale-95 starting:opacity-0',
        sizeClassNames[size],
      )}
    >
      <div className="space-y-4">
        <header className="space-y-1">
          <h2 id={titleId} className="text-base font-semibold text-neutral-900">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="text-sm text-neutral-600">
              {description}
            </p>
          )}
        </header>
        {children}
        <footer className="flex justify-end gap-2 pt-1">
          <Button onClick={() => dialogRef.current?.close()}>{closeLabel}</Button>
          {actions}
        </footer>
      </div>
    </dialog>
  );
}
