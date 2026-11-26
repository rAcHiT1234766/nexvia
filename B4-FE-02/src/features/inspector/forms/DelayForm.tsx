import type { DelayConfig } from '@/domain/nodes/delay';

import { ChoiceField } from '../fields/ChoiceField';
import { DateTimeField } from '../fields/DateTimeField';
import { NumberField } from '../fields/NumberField';
import { SelectField, type Option } from '../fields/SelectField';

import type { NodeFormProps } from './types';

const modeOptions: readonly Option<DelayConfig['mode']>[] = [
  { value: 'duration', label: 'For a while' },
  { value: 'until', label: 'Until a date' },
];

const unitOptions: readonly Option<DelayConfig['unit']>[] = [
  { value: 'minutes', label: 'Minutes' },
  { value: 'hours', label: 'Hours' },
  { value: 'days', label: 'Days' },
];

export function DelayForm({ config, errorFor, onChange }: NodeFormProps<'delay'>) {
  const update = (changes: Partial<DelayConfig>) => onChange({ ...config, ...changes });

  return (
    <>
      <ChoiceField
        label="Wait"
        value={config.mode}
        options={modeOptions}
        onChange={(mode) => update({ mode })}
      />
      {config.mode === 'duration' ? (
        <div className="grid grid-cols-2 items-start gap-3">
          <NumberField
            label="Amount"
            min={1}
            value={config.amount}
            error={errorFor('amount')}
            onChange={(amount) => update({ amount })}
          />
          <SelectField
            label="Unit"
            value={config.unit}
            options={unitOptions}
            onChange={(unit) => update({ unit })}
          />
        </div>
      ) : (
        <DateTimeField
          label="Wait until"
          hint="In your local time."
          value={config.until}
          error={errorFor('until')}
          onChange={(until) => update({ until })}
        />
      )}
    </>
  );
}
