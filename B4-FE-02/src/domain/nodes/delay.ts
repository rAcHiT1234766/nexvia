import { z } from 'zod';

import { isBlank, type ConfigIssue } from './configChecks';
import type { NodeDefinition } from './registry';

export const delayUnits = ['minutes', 'hours', 'days'] as const;

export const delayConfigSchema = z.object({
  mode: z.enum(['duration', 'until']),
  // null while the amount field is empty, so a cleared input isn't stored as a made-up number.
  amount: z.number().nullable(),
  unit: z.enum(delayUnits),
  // ISO date-time, only used in 'until' mode.
  until: z.string(),
});

export type DelayConfig = z.infer<typeof delayConfigSchema>;

export const delaySpecConfigSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('duration'), amount: z.int().min(1), unit: z.enum(delayUnits) }),
  z.object({ mode: z.literal('until'), until: z.iso.datetime() }),
]);

export type DelaySpecConfig = z.infer<typeof delaySpecConfigSchema>;

function toDelaySpec({ mode, amount, unit, until }: DelayConfig): DelaySpecConfig {
  // Export is blocked while the amount is missing, and the spec check rejects 0 anyway.
  return mode === 'until' ? { mode, until } : { mode, amount: amount ?? 0, unit };
}

function createDefaultDelay(): DelayConfig {
  return { mode: 'duration', amount: 1, unit: 'hours', until: '' };
}

function validateDelay({ mode, amount, until }: DelayConfig): ConfigIssue[] {
  if (mode === 'until') {
    if (isBlank(until)) {
      return [{ field: 'until', message: 'Choose the date and time to wait until.' }];
    }
    return Number.isNaN(Date.parse(until))
      ? [{ field: 'until', message: 'Enter a valid date and time.' }]
      : [];
  }
  if (amount === null) {
    return [{ field: 'amount', message: 'Enter how long to wait.' }];
  }
  return Number.isInteger(amount) && amount >= 1
    ? []
    : [{ field: 'amount', message: 'Enter a whole number of 1 or more.' }];
}

export const delayDefinition: NodeDefinition<DelayConfig, DelaySpecConfig> = {
  label: 'Delay',
  acceptsInput: true,
  outputHandles: ['out'],
  createDefaultConfig: createDefaultDelay,
  validateConfig: validateDelay,
  // The time the run carries on, filled in by the simulator.
  describeOutput: () => ({ resumedAt: '' }),
  collectReferences: () => [],
  toSpecConfig: toDelaySpec,
  fromSpecConfig: (specConfig) => ({ ...createDefaultDelay(), ...specConfig }),
};
