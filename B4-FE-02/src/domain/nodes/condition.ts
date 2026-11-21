import { z } from 'zod';

import { createId } from '@/lib/ids';

import type { NodeDefinition } from './registry';

export const conditionOperators = [
  'equals',
  'not_equals',
  'greater_than',
  'greater_or_equal',
  'less_than',
  'less_or_equal',
  'contains',
  'is_empty',
  'is_not_empty',
] as const;

export type ConditionOperator = (typeof conditionOperators)[number];

export function operatorTakesValue(operator: ConditionOperator): boolean {
  return operator !== 'is_empty' && operator !== 'is_not_empty';
}

const conditionRuleSchema = z.object({
  id: z.string(),
  field: z.string(),
  operator: z.enum(conditionOperators),
  // Kept as text and interpreted at evaluation time, so "10000" can compare against a number.
  value: z.string(),
});

export const conditionConfigSchema = z.object({
  match: z.enum(['all', 'any']),
  rules: z.array(conditionRuleSchema),
});

export type ConditionRule = z.infer<typeof conditionRuleSchema>;
export type ConditionConfig = z.infer<typeof conditionConfigSchema>;

export function createEmptyRule(): ConditionRule {
  return { id: createId('r'), field: '', operator: 'equals', value: '' };
}

export const conditionDefinition: NodeDefinition<ConditionConfig> = {
  label: 'Condition',
  acceptsInput: true,
  outputHandles: ['true', 'false'],
  createDefaultConfig: () => ({ match: 'all', rules: [createEmptyRule()] }),
};
