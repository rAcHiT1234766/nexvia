import { clsx } from 'clsx';
import { useRef, type ChangeEvent } from 'react';

import { VariableMenu } from '../variables/VariableMenu';

import { controlClassName, type ControlProps } from './Field';

type TemplateInputProps = Partial<ControlProps> & {
  'aria-label'?: string;
  // Names the field for the variable button, which sits outside the field's label.
  fieldLabel: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  isMultiline?: boolean;
  // Code such as JSON gets a monospace font and no spell checking.
  isCode?: boolean;
};

// A text input or textarea with a button that inserts {{variables}} at the cursor.
export function TemplateInput({
  fieldLabel,
  value,
  onChange,
  error,
  isMultiline = false,
  isCode = false,
  ...inputProps
}: TemplateInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const insertVariable = (path: string) => {
    const element = inputRef.current ?? textAreaRef.current;
    const token = `{{${path}}}`;
    const start = element?.selectionStart ?? value.length;
    const end = element?.selectionEnd ?? start;
    onChange(value.slice(0, start) + token + value.slice(end));
    const cursor = start + token.length;
    // Put the cursor after the variable once React has rendered the new value.
    requestAnimationFrame(() => {
      element?.focus();
      element?.setSelectionRange(cursor, cursor);
    });
  };

  const sharedProps = {
    ...inputProps,
    value,
    spellCheck: !isCode,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
    className: controlClassName(error, clsx('flex-1', isCode && 'font-mono text-xs')),
  };

  return (
    <div className="flex flex-wrap items-start gap-1">
      {isMultiline ? (
        <textarea ref={textAreaRef} rows={isCode ? 6 : 4} {...sharedProps} />
      ) : (
        <input ref={inputRef} type="text" {...sharedProps} />
      )}
      <VariableMenu fieldLabel={fieldLabel} onPick={insertVariable} />
    </div>
  );
}
