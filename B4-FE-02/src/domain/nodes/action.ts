import { z } from 'zod';

import type { NodeDefinition } from './registry';

export const actionTypes = ['http_request', 'send_email', 'update_record'] as const;
export const httpMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

const keyValueListSchema = z.array(z.object({ key: z.string(), value: z.string() }));

// Settings for every action type are kept so switching types in the inspector doesn't lose
// input. The export only includes the settings for the chosen type.
export const actionConfigSchema = z.object({
  actionType: z.enum(actionTypes),
  http: z.object({
    method: z.enum(httpMethods),
    url: z.string(),
    headers: keyValueListSchema,
    query: keyValueListSchema,
    body: z.string(),
  }),
  email: z.object({ to: z.string(), subject: z.string(), body: z.string() }),
  record: z.object({ entity: z.string(), recordId: z.string(), fields: keyValueListSchema }),
  mockResponse: z.object({ status: z.number(), body: z.string() }),
});

export type ActionConfig = z.infer<typeof actionConfigSchema>;

export const actionDefinition: NodeDefinition<ActionConfig> = {
  label: 'Action',
  acceptsInput: true,
  outputHandles: ['out'],
  createDefaultConfig: () => ({
    actionType: 'http_request',
    http: { method: 'GET', url: '', headers: [], query: [], body: '' },
    email: { to: '', subject: '', body: '' },
    record: { entity: '', recordId: '', fields: [] },
    mockResponse: { status: 200, body: '{}' },
  }),
};
