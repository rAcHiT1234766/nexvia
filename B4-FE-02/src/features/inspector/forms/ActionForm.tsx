import type { ActionConfig } from '@/domain/nodes/action';

import { SelectField, type Option } from '../fields/SelectField';

import { EmailFields } from './action/EmailFields';
import { HttpRequestFields } from './action/HttpRequestFields';
import { MockResponseFields } from './action/MockResponseFields';
import { RecordFields } from './action/RecordFields';
import type { NodeFormProps } from './types';

const actionTypeOptions: readonly Option<ActionConfig['actionType']>[] = [
  { value: 'http_request', label: 'Call an API' },
  { value: 'send_email', label: 'Send an email' },
  { value: 'update_record', label: 'Update a record' },
];

export function ActionForm({ config, errorFor, onChange }: NodeFormProps<'action'>) {
  const update = (changes: Partial<ActionConfig>) => onChange({ ...config, ...changes });

  return (
    <>
      <SelectField
        label="Action"
        value={config.actionType}
        options={actionTypeOptions}
        onChange={(actionType) => update({ actionType })}
      />
      {config.actionType === 'http_request' && (
        <HttpRequestFields
          settings={config.http}
          errorFor={errorFor}
          onChange={(http) => update({ http })}
        />
      )}
      {config.actionType === 'send_email' && (
        <EmailFields
          settings={config.email}
          errorFor={errorFor}
          onChange={(email) => update({ email })}
        />
      )}
      {config.actionType === 'update_record' && (
        <RecordFields
          settings={config.record}
          errorFor={errorFor}
          onChange={(record) => update({ record })}
        />
      )}
      <MockResponseFields
        settings={config.mockResponse}
        errorFor={errorFor}
        onChange={(mockResponse) => update({ mockResponse })}
      />
    </>
  );
}
