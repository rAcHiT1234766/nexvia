import { z } from 'zod';

import type { NodeDefinition } from './registry';

export const triggerTypes = ['manual', 'webhook', 'schedule', 'event'] as const;

// Every trigger type's fields are kept so switching types in the inspector doesn't lose input.
// The export only includes the fields that apply to the chosen type.
export const triggerConfigSchema = z.object({
  triggerType: z.enum(triggerTypes),
  eventName: z.string(),
  cron: z.string(),
  samplePayload: z.string(),
});

export type TriggerConfig = z.infer<typeof triggerConfigSchema>;

export const triggerDefinition: NodeDefinition<TriggerConfig> = {
  label: 'Trigger',
  acceptsInput: false,
  outputHandles: ['out'],
  createDefaultConfig: () => ({
    triggerType: 'manual',
    eventName: '',
    cron: '',
    samplePayload: '{}',
  }),
};
