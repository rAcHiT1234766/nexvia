import type { ActionConfig } from '@/domain/nodes/action';

import { FormSection } from '../../fields/FormSection';
import { NumberField } from '../../fields/NumberField';
import { TextAreaField } from '../../fields/TextAreaField';
import type { SettingsFieldsProps } from '../types';

type MockResponse = ActionConfig['mockResponse'];

export function MockResponseFields({
  settings,
  errorFor,
  onChange,
}: SettingsFieldsProps<MockResponse>) {
  const update = (changes: Partial<MockResponse>) => onChange({ ...settings, ...changes });

  return (
    <FormSection
      title="Test response"
      description="What this action returns when you simulate the workflow. A status of 400 or more makes the run fail here."
    >
      <NumberField
        label="Status code"
        min={100}
        max={599}
        value={settings.status}
        error={errorFor('mockResponse.status')}
        onChange={(status) => update({ status })}
      />
      <TextAreaField
        isCode
        label="Response body"
        hint="Optional JSON. Later steps can use its fields as variables."
        value={settings.body}
        error={errorFor('mockResponse.body')}
        onChange={(body) => update({ body })}
      />
    </FormSection>
  );
}
