import { controlClassName, Field, type FieldProps } from './Field';

interface NumberFieldProps extends FieldProps {
  // null while the input is empty.
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
}

export function NumberField({ value, onChange, min, max, ...field }: NumberFieldProps) {
  return (
    <Field {...field}>
      {(control) => (
        <input
          {...control}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value ?? ''}
          onChange={(event) =>
            onChange(event.target.value === '' ? null : Number(event.target.value))
          }
          className={controlClassName(field.error)}
        />
      )}
    </Field>
  );
}
