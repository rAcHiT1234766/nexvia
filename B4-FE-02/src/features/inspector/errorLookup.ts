import type { ConfigIssue } from '@/domain/nodes/configChecks';

export type ErrorLookup = (field: string) => string | undefined;

// Forms ask for the message of one config field at a time, such as 'http.url'.
export function createErrorLookup(issues: readonly ConfigIssue[]): ErrorLookup {
  const messages = new Map(issues.map((issue) => [issue.field, issue.message]));
  return (field) => messages.get(field);
}
