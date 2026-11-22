import { z } from 'zod';

import { extractReferences } from '../templates';

import {
  checkJson,
  checkKeyNames,
  collectIssues,
  isBlank,
  isEmailList,
  isHttpUrl,
  type ConfigIssue,
} from './configChecks';
import type { NodeDefinition } from './registry';
import { mockResponseOutput, simulateAction } from './simulateAction';

export const actionTypes = ['http_request', 'send_email', 'update_record'] as const;
export const httpMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

const keyValuePairSchema = z.object({ key: z.string(), value: z.string() });
const keyValueListSchema = z.array(keyValuePairSchema);

// Settings for every action type are kept so switching types in the inspector doesn't lose
// input. The export only includes the settings for the chosen type.
const httpSettingsSchema = z.object({
  method: z.enum(httpMethods),
  url: z.string(),
  headers: keyValueListSchema,
  query: keyValueListSchema,
  body: z.string(),
});
const emailSettingsSchema = z.object({ to: z.string(), subject: z.string(), body: z.string() });
const recordSettingsSchema = z.object({
  entity: z.string(),
  recordId: z.string(),
  fields: keyValueListSchema,
});

export const actionConfigSchema = z.object({
  actionType: z.enum(actionTypes),
  http: httpSettingsSchema,
  email: emailSettingsSchema,
  record: recordSettingsSchema,
  // status is null while its field is empty, so a cleared input isn't stored as a made-up code.
  mockResponse: z.object({ status: z.number().nullable(), body: z.string() }),
});

export type KeyValuePair = z.infer<typeof keyValuePairSchema>;
export type ActionConfig = z.infer<typeof actionConfigSchema>;

export const actionSpecConfigSchema = z.discriminatedUnion('actionType', [
  z.object({ actionType: z.literal('http_request'), http: httpSettingsSchema }),
  z.object({ actionType: z.literal('send_email'), email: emailSettingsSchema }),
  z.object({ actionType: z.literal('update_record'), record: recordSettingsSchema }),
]);

export type ActionSpecConfig = z.infer<typeof actionSpecConfigSchema>;

function validateHttp({ url, headers, query, body }: ActionConfig['http']): ConfigIssue[] {
  return [
    ...collectIssues([
      isBlank(url) && { field: 'http.url', message: 'Enter the URL to call.' },
      !isBlank(url) &&
        !isHttpUrl(url) && {
          field: 'http.url',
          message: 'Enter a full URL that starts with https:// or http://.',
        },
      checkJson('http.body', 'The body', body),
    ]),
    ...checkKeyNames('http.headers', headers, 'header'),
    ...checkKeyNames('http.query', query, 'query parameter'),
  ];
}

function validateEmail({ to, subject }: ActionConfig['email']): ConfigIssue[] {
  return collectIssues([
    isBlank(to) && { field: 'email.to', message: 'Enter who the email goes to.' },
    !isBlank(to) &&
      !isEmailList(to) && {
        field: 'email.to',
        message: 'Enter email addresses separated by commas, or a variable.',
      },
    isBlank(subject) && { field: 'email.subject', message: 'Enter a subject.' },
  ]);
}

function validateRecord({ entity, recordId, fields }: ActionConfig['record']): ConfigIssue[] {
  return [
    ...collectIssues([
      isBlank(entity) && {
        field: 'record.entity',
        message: 'Enter the type of record, such as invoice.',
      },
      isBlank(recordId) && {
        field: 'record.recordId',
        message: 'Enter the ID of the record to update.',
      },
      fields.length === 0 && { field: 'record.fields', message: 'Add at least one field to set.' },
    ]),
    ...checkKeyNames('record.fields', fields, 'field'),
  ];
}

function validateMockResponse({ status, body }: ActionConfig['mockResponse']): ConfigIssue[] {
  return collectIssues([
    status === null && { field: 'mockResponse.status', message: 'Enter a status code.' },
    status !== null &&
      !(Number.isInteger(status) && status >= 100 && status <= 599) && {
        field: 'mockResponse.status',
        message: 'Enter a status code between 100 and 599.',
      },
    checkJson('mockResponse.body', 'The response body', body),
  ]);
}

// Only the chosen action type's settings count; the others are kept as drafts.
function validateSettings({ actionType, http, email, record }: ActionConfig): ConfigIssue[] {
  switch (actionType) {
    case 'http_request':
      return validateHttp(http);
    case 'send_email':
      return validateEmail(email);
    case 'update_record':
      return validateRecord(record);
  }
}

function validateAction(config: ActionConfig): ConfigIssue[] {
  return [...validateSettings(config), ...validateMockResponse(config.mockResponse)];
}

const valuesOf = (rows: KeyValuePair[]) => rows.map((row) => row.value);

// Text that may contain {{variables}}, for the chosen action type only.
function listTemplates({ actionType, http, email, record }: ActionConfig): string[] {
  switch (actionType) {
    case 'http_request':
      return [http.url, ...valuesOf(http.headers), ...valuesOf(http.query), http.body];
    case 'send_email':
      return [email.to, email.subject, email.body];
    case 'update_record':
      return [record.recordId, ...valuesOf(record.fields)];
  }
}

function toActionSpec({ actionType, http, email, record }: ActionConfig): ActionSpecConfig {
  switch (actionType) {
    case 'http_request':
      return { actionType, http };
    case 'send_email':
      return { actionType, email };
    case 'update_record':
      return { actionType, record };
  }
}

function createDefaultAction(): ActionConfig {
  return {
    actionType: 'http_request',
    http: { method: 'GET', url: '', headers: [], query: [], body: '' },
    email: { to: '', subject: '', body: '' },
    record: { entity: '', recordId: '', fields: [] },
    mockResponse: { status: 200, body: '{}' },
  };
}

export const actionDefinition: NodeDefinition<ActionConfig, ActionSpecConfig> = {
  label: 'Action',
  acceptsInput: true,
  outputHandles: ['out'],
  failureHandle: 'failure',
  outputLabels: { failure: 'On failure' },
  createDefaultConfig: createDefaultAction,
  validateConfig: validateAction,
  describeOutput: ({ mockResponse }) => mockResponseOutput(mockResponse),
  collectReferences: (config) => listTemplates(config).flatMap(extractReferences),
  toSpecConfig: toActionSpec,
  fromSpecConfig: (specConfig) => ({ ...createDefaultAction(), ...specConfig }),
  simulate: simulateAction,
};
