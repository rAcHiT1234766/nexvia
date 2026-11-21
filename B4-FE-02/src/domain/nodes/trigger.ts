import { z } from 'zod';

import { tryParseJson } from '@/lib/json';

import {
  checkJson,
  collectIssues,
  isBlank,
  isCronExpression,
  type ConfigIssue,
} from './configChecks';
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

// A webhook's path is kept in eventName too, so both read as "what starts the workflow".
export const triggerSpecConfigSchema = z.discriminatedUnion('triggerType', [
  z.object({ triggerType: z.literal('manual') }),
  z.object({ triggerType: z.enum(['webhook', 'event']), eventName: z.string().min(1) }),
  z.object({ triggerType: z.literal('schedule'), cron: z.string().min(1) }),
]);

export type TriggerSpecConfig = z.infer<typeof triggerSpecConfigSchema>;

function toTriggerSpec({ triggerType, eventName, cron }: TriggerConfig): TriggerSpecConfig {
  if (triggerType === 'manual') {
    return { triggerType };
  }
  return triggerType === 'schedule' ? { triggerType, cron } : { triggerType, eventName };
}

function createDefaultTrigger(): TriggerConfig {
  return { triggerType: 'manual', eventName: '', cron: '', samplePayload: '{}' };
}

function validateTrigger({
  triggerType,
  eventName,
  cron,
  samplePayload,
}: TriggerConfig): ConfigIssue[] {
  return collectIssues([
    triggerType === 'webhook' &&
      isBlank(eventName) && {
        field: 'eventName',
        message: 'Enter the path the webhook listens on, such as orders/created.',
      },
    triggerType === 'event' &&
      isBlank(eventName) && {
        field: 'eventName',
        message: 'Enter the event that starts the workflow, such as invoice.received.',
      },
    triggerType === 'schedule' &&
      !isCronExpression(cron) && {
        field: 'cron',
        message: 'Enter a cron schedule with five fields, such as 0 9 * * 1 for Mondays at 9:00.',
      },
    checkJson('samplePayload', 'The sample payload', samplePayload),
  ]);
}

export const triggerDefinition: NodeDefinition<TriggerConfig, TriggerSpecConfig> = {
  label: 'Trigger',
  acceptsInput: false,
  outputHandles: ['out'],
  createDefaultConfig: createDefaultTrigger,
  validateConfig: validateTrigger,
  describeOutput: ({ samplePayload }) => tryParseJson(samplePayload),
  collectReferences: () => [],
  toSpecConfig: toTriggerSpec,
  fromSpecConfig: (specConfig) => ({ ...createDefaultTrigger(), ...specConfig }),
};
