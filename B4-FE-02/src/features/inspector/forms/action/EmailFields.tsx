import type { ActionConfig } from '@/domain/nodes/action';

import { TemplateField } from '../../fields/TemplateField';
import type { SettingsFieldsProps } from '../types';

type EmailSettings = ActionConfig['email'];

export function EmailFields({ settings, errorFor, onChange }: SettingsFieldsProps<EmailSettings>) {
  const update = (changes: Partial<EmailSettings>) => onChange({ ...settings, ...changes });

  return (
    <>
      <TemplateField
        label="To"
        placeholder="finance@example.com"
        hint="Separate several addresses with commas."
        value={settings.to}
        error={errorFor('email.to')}
        onChange={(to) => update({ to })}
      />
      <TemplateField
        label="Subject"
        value={settings.subject}
        error={errorFor('email.subject')}
        onChange={(subject) => update({ subject })}
      />
      <TemplateField
        isMultiline
        label="Message"
        value={settings.body}
        onChange={(body) => update({ body })}
      />
    </>
  );
}
