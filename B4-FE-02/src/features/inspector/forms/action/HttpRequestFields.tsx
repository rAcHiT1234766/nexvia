import { httpMethods, type ActionConfig } from '@/domain/nodes/action';

import { KeyValueList } from '../../fields/KeyValueList';
import { SelectField } from '../../fields/SelectField';
import { TextAreaField } from '../../fields/TextAreaField';
import { TextField } from '../../fields/TextField';
import type { SettingsFieldsProps } from '../types';

type HttpSettings = ActionConfig['http'];

const methodOptions = httpMethods.map((method) => ({ value: method, label: method }));

export function HttpRequestFields({
  settings,
  errorFor,
  onChange,
}: SettingsFieldsProps<HttpSettings>) {
  const update = (changes: Partial<HttpSettings>) => onChange({ ...settings, ...changes });

  return (
    <>
      <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-2">
        <SelectField
          label="Method"
          value={settings.method}
          options={methodOptions}
          onChange={(method) => update({ method })}
        />
        <TextField
          label="URL"
          placeholder="https://api.example.com/orders"
          value={settings.url}
          error={errorFor('http.url')}
          onChange={(url) => update({ url })}
        />
      </div>
      <KeyValueList
        label="Headers"
        itemName="header"
        field="http.headers"
        rows={settings.headers}
        errorFor={errorFor}
        onChange={(headers) => update({ headers })}
      />
      <KeyValueList
        label="Query parameters"
        itemName="query parameter"
        field="http.query"
        rows={settings.query}
        errorFor={errorFor}
        onChange={(query) => update({ query })}
      />
      <TextAreaField
        isCode
        label="Body"
        hint='Optional JSON. Put variables inside strings, like "{{trigger.order.id}}".'
        value={settings.body}
        error={errorFor('http.body')}
        onChange={(body) => update({ body })}
      />
    </>
  );
}
