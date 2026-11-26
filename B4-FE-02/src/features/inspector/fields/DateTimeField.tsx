import { controlClassName, Field, type FieldProps } from './Field';

const MINUTE_MS = 60_000;

// The input shows local time as "2026-11-21T09:30", while the config stores an ISO timestamp.
function toInputValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const local = new Date(date.getTime() - date.getTimezoneOffset() * MINUTE_MS);
  return local.toISOString().slice(0, 16);
}

function fromInputValue(local: string): string {
  return local === '' ? '' : new Date(local).toISOString();
}

interface DateTimeFieldProps extends FieldProps {
  value: string;
  onChange: (value: string) => void;
}

export function DateTimeField({ value, onChange, ...field }: DateTimeFieldProps) {
  return (
    <Field {...field}>
      {(control) => (
        <input
          {...control}
          type="datetime-local"
          value={toInputValue(value)}
          onChange={(event) => onChange(fromInputValue(event.target.value))}
          className={controlClassName(field.error)}
        />
      )}
    </Field>
  );
}
