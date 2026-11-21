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
  validateConfig: validateTrigger,
  describeOutput: ({ samplePayload }) => tryParseJson(samplePayload),
  collectReferences: () => [],
};
