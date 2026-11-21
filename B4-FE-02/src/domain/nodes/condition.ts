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

const matchModes = ['all', 'any'] as const;

export const conditionConfigSchema = z.object({
  match: z.enum(matchModes),
  rules: z.array(conditionRuleSchema),
});

export type ConditionRule = z.infer<typeof conditionRuleSchema>;
export type ConditionConfig = z.infer<typeof conditionConfigSchema>;

export const conditionSpecConfigSchema = z.object({
  match: z.enum(matchModes),
  rules: z
    .array(
      z.object({
        field: z.string().min(1),
        operator: z.enum(conditionOperators),
        // Left out for is_empty and is_not_empty, which compare with nothing.
        value: z.union([z.string(), z.number(), z.boolean()]).optional(),
      }),
    )
    .min(1),
});

export type ConditionSpecConfig = z.infer<typeof conditionSpecConfigSchema>;

/** Reads a rule's text value as a number or boolean when it looks like one, such as "10000". */
export function parseRuleValue(text: string): string | number | boolean {
  if (isNumeric(text)) {
    return Number(text);
  }
  return text === 'true' || text === 'false' ? text === 'true' : text;
}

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

function toConditionSpec({ match, rules }: ConditionConfig): ConditionSpecConfig {
  return {
    match,
    rules: rules.map(({ field, operator, value }) =>
      operatorTakesValue(operator)
        ? { field, operator, value: parseRuleValue(value) }
        : { field, operator },
    ),
  };
}

function fromConditionSpec({ match, rules }: ConditionSpecConfig): ConditionConfig {
  return {
    match,
    rules: rules.map(({ field, operator, value }) => ({
      ...createEmptyRule(),
      field,
      operator,
      value: value === undefined ? '' : String(value),
    })),
  };
}

export const conditionDefinition: NodeDefinition<ConditionConfig, ConditionSpecConfig> = {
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
  toSpecConfig: toConditionSpec,
  fromSpecConfig: fromConditionSpec,
};
