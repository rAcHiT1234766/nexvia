import { parseJson } from '@/lib/json';

import { fillTemplates } from '../templates';

export interface ConfigIssue {
  // Dot path into the config, such as 'http.url' or 'rules.0.value'.
  field: string;
  message: string;
}

const EMAIL_ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CRON_FIELD = /^[\d*,/-]+$/;

/** Lets checks be written as `condition && issue`, keeping only the issues that apply. */
export function collectIssues(checks: (ConfigIssue | false | null)[]): ConfigIssue[] {
  return checks.filter((check): check is ConfigIssue => Boolean(check));
}

export function isBlank(text: string): boolean {
  return text.trim() === '';
}

export function isNumeric(text: string): boolean {
  return !isBlank(text) && Number.isFinite(Number(text));
}

// Variables are filled in at run time, so they're checked with a stand-in value.
export function isHttpUrl(text: string): boolean {
  const url = text.trim();
  // A URL that starts with a variable gets its scheme and host from the data.
  if (url.startsWith('{{')) {
    return true;
  }
  try {
    const { protocol } = new URL(fillTemplates(url, () => 'value'));
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

export function isEmailList(text: string): boolean {
  return fillTemplates(text, () => 'someone@example.com')
    .split(',')
    .every((address) => EMAIL_ADDRESS.test(address.trim()));
}

// Five fields: minute, hour, day of month, month and day of week.
export function isCronExpression(text: string): boolean {
  const fields = text.trim().split(/\s+/);
  return fields.length === 5 && fields.every((field) => CRON_FIELD.test(field));
}

// An empty JSON field means "no data", so only text that is there gets checked.
export function checkJson(field: string, label: string, text: string): ConfigIssue | null {
  if (isBlank(text)) {
    return null;
  }
  const result = parseJson(text);
  return result.ok ? null : { field, message: `${label} isn't valid JSON: ${result.error}` };
}

export function checkKeyNames(
  field: string,
  rows: readonly { key: string }[],
  itemName: string,
): ConfigIssue[] {
  return rows.flatMap((row, index) =>
    isBlank(row.key)
      ? [{ field: `${field}.${index}.key`, message: `Name this ${itemName}, or remove it.` }]
      : [],
  );
}
