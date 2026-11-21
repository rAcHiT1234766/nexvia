import { Field, type FieldProps } from './Field';
import { TemplateInput } from './TemplateInput';

interface TemplateFieldProps extends FieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  isMultiline?: boolean;
  isCode?: boolean;
}

export function TemplateField({
  value,
  onChange,
  placeholder,
  isMultiline,
  isCode,
  ...field
}: TemplateFieldProps) {
  return (
    <Field {...field}>
      {(control) => (
        <TemplateInput
          {...control}
          fieldLabel={field.label}
          value={value}
          onChange={onChange}
          error={field.error}
          placeholder={placeholder}
          isMultiline={isMultiline}
          isCode={isCode}
        />
      )}
    </Field>
  );
}
