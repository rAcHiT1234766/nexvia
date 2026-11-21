import { clsx } from 'clsx';
import { useId } from 'react';

import type { Option } from './SelectField';

interface ChoiceFieldProps<TValue extends string> {
  label: string;
  value: TValue;
  options: readonly Option<TValue>[];
  onChange: (value: TValue) => void;
}

// A segmented control built from radio buttons, so arrow keys and screen readers work as usual.
export function ChoiceField<TValue extends string>({
  label,
  value,
  options,
  onChange,
}: ChoiceFieldProps<TValue>) {
  const name = useId();

  return (
    <fieldset>
      <legend className="pb-1 text-xs font-medium text-neutral-700">{label}</legend>
      <div className="flex gap-0.5 rounded-md border border-neutral-300 bg-neutral-100 p-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            className={clsx(
              'flex-1 cursor-pointer rounded-sm px-2 py-1 text-center text-sm has-focus-visible:outline-2 has-focus-visible:outline-accent-600',
              option.value === value
                ? 'bg-white font-medium text-neutral-900 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
