import { z } from 'zod';

import { createId } from '@/lib/ids';

import { collectIssues, isBlank, isNumeric, type ConfigIssue } from './configChecks';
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

const amountOperators: ReadonlySet<ConditionOperator> = new Set([
  'greater_than',
  'greater_or_equal',
  'less_than',
  'less_or_equal',
]);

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

function validateRule({ field, operator, value }: ConditionRule, index: number): ConfigIssue[] {
  const valueField = `rules.${index}.value`;
  return collectIssues([
    isBlank(field) && {
      field: `rules.${index}.field`,
      message: 'Choose the data this rule checks.',
    },
    operatorTakesValue(operator) &&
      isBlank(value) && { field: valueField, message: 'Enter the value to compare with.' },
    amountOperators.has(operator) &&
      !isBlank(value) &&
      !isNumeric(value) && { field: valueField, message: 'Enter a number, such as 10000.' },
  ]);
}

function validateCondition({ rules }: ConditionConfig): ConfigIssue[] {
  return rules.length === 0
    ? [{ field: 'rules', message: 'Add at least one rule.' }]
    : rules.flatMap(validateRule);
}

export const conditionDefinition: NodeDefinition<ConditionConfig> = {
  label: 'Condition',
  acceptsInput: true,
  outputHandles: ['true', 'false'],
  outputLabels: { true: 'Yes', false: 'No' },
  createDefaultConfig: () => ({ match: 'all', rules: [createEmptyRule()] }),
  validateConfig: validateCondition,
  // A condition only picks the next path; it adds no data to the run.
  describeOutput: () => undefined,
  // Rule fields are variable paths themselves, picked without the {{ }}.
  collectReferences: ({ rules }) =>
    rules.map((rule) => rule.field).filter((field) => !isBlank(field)),
};
