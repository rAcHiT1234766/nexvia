import type { ActionConfig } from '@/domain/nodes/action';

import { KeyValueList } from '../../fields/KeyValueList';
import { TemplateField } from '../../fields/TemplateField';
import { TextField } from '../../fields/TextField';
import type { SettingsFieldsProps } from '../types';

type RecordSettings = ActionConfig['record'];

export function RecordFields({
  settings,
  errorFor,
  onChange,
}: SettingsFieldsProps<RecordSettings>) {
  const update = (changes: Partial<RecordSettings>) => onChange({ ...settings, ...changes });

  return (
    <>
      <div className="grid grid-cols-2 items-start gap-2">
        <TextField
          label="Record type"
          placeholder="invoice"
          value={settings.entity}
          error={errorFor('record.entity')}
          onChange={(entity) => update({ entity })}
        />
        <TemplateField
          label="Record ID"
          placeholder="INV-1042"
          value={settings.recordId}
          error={errorFor('record.recordId')}
          onChange={(recordId) => update({ recordId })}
        />
      </div>
      <KeyValueList
        label="Fields to set"
        itemName="field"
        field="record.fields"
        rows={settings.fields}
        errorFor={errorFor}
        onChange={(fields) => update({ fields })}
      />
    </>
  );
}
