import type { ActionConfig } from '@/domain/nodes/action';

import { TextAreaField } from '../../fields/TextAreaField';
import { TextField } from '../../fields/TextField';
import type { SettingsFieldsProps } from '../types';

type EmailSettings = ActionConfig['email'];

export function EmailFields({ settings, errorFor, onChange }: SettingsFieldsProps<EmailSettings>) {
  const update = (changes: Partial<EmailSettings>) => onChange({ ...settings, ...changes });

  return (
    <>
      <TextField
        label="To"
        placeholder="finance@example.com"
        hint="Separate several addresses with commas."
        value={settings.to}
        error={errorFor('email.to')}
        onChange={(to) => update({ to })}
      />
      <TextField
        label="Subject"
        value={settings.subject}
        error={errorFor('email.subject')}
        onChange={(subject) => update({ subject })}
      />
      <TextAreaField label="Message" value={settings.body} onChange={(body) => update({ body })} />
    </>
  );
}
