import { controlClassName, Field, type FieldProps } from './Field';

export interface Option<TValue extends string> {
  value: TValue;
  label: string;
}

interface SelectFieldProps<TValue extends string> extends FieldProps {
  value: TValue;
  options: readonly Option<TValue>[];
  onChange: (value: TValue) => void;
}

export function SelectField<TValue extends string>({
  value,
  options,
  onChange,
  ...field
}: SelectFieldProps<TValue>) {
  // Looking the option up turns the DOM's plain string back into the typed value.
  const handleChange = (selected: string) => {
    const option = options.find((candidate) => candidate.value === selected);
    if (option) {
      onChange(option.value);
    }
  };

  return (
    <Field {...field}>
      {(control) => (
        <select
          {...control}
          value={value}
          onChange={(event) => handleChange(event.target.value)}
          className={controlClassName(field.error)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
