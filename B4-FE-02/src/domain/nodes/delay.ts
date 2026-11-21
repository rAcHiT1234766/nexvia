import { z } from 'zod';

import type { NodeDefinition } from './registry';

export const delayUnits = ['minutes', 'hours', 'days'] as const;

export const delayConfigSchema = z.object({
  mode: z.enum(['duration', 'until']),
  amount: z.number(),
  unit: z.enum(delayUnits),
  // ISO date-time, only used in 'until' mode.
  until: z.string(),
});

export type DelayConfig = z.infer<typeof delayConfigSchema>;

export const delayDefinition: NodeDefinition<DelayConfig> = {
  label: 'Delay',
  acceptsInput: true,
  outputHandles: ['out'],
  createDefaultConfig: () => ({ mode: 'duration', amount: 1, unit: 'hours', until: '' }),
};
