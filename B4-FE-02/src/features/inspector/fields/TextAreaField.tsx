import { controlClassName, Field, type FieldProps } from './Field';

interface TextAreaFieldProps extends FieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  // Code such as JSON gets a monospace font and no spell checking.
  isCode?: boolean;
}

export function TextAreaField({
  value,
  onChange,
  placeholder,
  isCode = false,
  ...field
}: TextAreaFieldProps) {
  return (
    <Field {...field}>
      {(control) => (
        <textarea
          {...control}
          rows={isCode ? 6 : 3}
          value={value}
          placeholder={placeholder}
          spellCheck={!isCode}
          onChange={(event) => onChange(event.target.value)}
          className={controlClassName(field.error, isCode ? 'font-mono text-xs' : undefined)}
        />
      )}
    </Field>
  );
}
