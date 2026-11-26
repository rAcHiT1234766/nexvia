import { clsx } from 'clsx';
import { CircleAlert } from 'lucide-react';
import { useId, type ReactNode } from 'react';

export interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
}

export interface ControlProps {
  id: string;
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
}

export function controlClassName(error: string | undefined, className?: string): string {
  return clsx(
    'w-full min-w-0 rounded-md border bg-white px-2.5 py-1.5 text-sm text-neutral-900 placeholder:text-neutral-500 focus:border-accent-600 focus:outline-3 focus:outline-offset-0 focus:outline-accent-600/20',
    error ? 'border-danger-400' : 'border-neutral-300',
    className,
  );
}

interface FieldShellProps extends FieldProps {
  children: (control: ControlProps) => ReactNode;
}

// Wires the label, hint and error to the control so screen readers announce them together.
export function Field({ label, hint, error, children }: FieldShellProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ');

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-medium text-neutral-700">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy || undefined,
      })}
      {hint && (
        <p id={hintId} className="text-xs text-neutral-500">
          {hint}
        </p>
      )}
      {error && <FieldError id={errorId} message={error} />}
    </div>
  );
}

export function FieldError({ id, message }: { id?: string; message: string }) {
  return (
    <p id={id} className="flex items-start gap-1 text-xs text-danger-700">
      <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
      {message}
    </p>
  );
}
