import type { TriggerConfig } from '@/domain/nodes/trigger';

import { SelectField, type Option } from '../fields/SelectField';
import { TextAreaField } from '../fields/TextAreaField';
import { TextField } from '../fields/TextField';

import type { NodeFormProps } from './types';

const triggerTypeOptions: readonly Option<TriggerConfig['triggerType']>[] = [
  { value: 'manual', label: 'Started by hand' },
  { value: 'webhook', label: 'A webhook is called' },
  { value: 'schedule', label: 'On a schedule' },
  { value: 'event', label: 'An event happens' },
];

export function TriggerForm({ config, errorFor, onChange }: NodeFormProps<'trigger'>) {
  const update = (changes: Partial<TriggerConfig>) => onChange({ ...config, ...changes });

  return (
    <>
      <SelectField
        label="Starts when"
        value={config.triggerType}
        options={triggerTypeOptions}
        onChange={(triggerType) => update({ triggerType })}
      />
      {config.triggerType === 'webhook' && (
        <TextField
          label="Webhook path"
          placeholder="orders/created"
          value={config.eventName}
          error={errorFor('eventName')}
          onChange={(eventName) => update({ eventName })}
        />
      )}
      {config.triggerType === 'event' && (
        <TextField
          label="Event name"
          placeholder="invoice.received"
          value={config.eventName}
          error={errorFor('eventName')}
          onChange={(eventName) => update({ eventName })}
        />
      )}
      {config.triggerType === 'schedule' && (
        <TextField
          label="Schedule"
          placeholder="0 9 * * 1"
          hint="Cron format: minute, hour, day of month, month and day of week."
          value={config.cron}
          error={errorFor('cron')}
          onChange={(cron) => update({ cron })}
        />
      )}
      <TextAreaField
        isCode
        label="Sample payload"
        hint="Example of the data the trigger receives, as JSON. Its fields become variables for later steps, and it is the default test event."
        value={config.samplePayload}
        error={errorFor('samplePayload')}
        onChange={(samplePayload) => update({ samplePayload })}
      />
    </>
  );
}
