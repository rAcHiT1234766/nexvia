import type { ConditionConfig, ConditionRule } from '../nodes/condition';
import type { ConditionOperator } from '../nodes/conditionOperators';
import { isNumeric } from '../nodes/configChecks';
import { readPath } from '../paths';

import type { RunContext } from './types';

export interface RuleResult {
  rule: ConditionRule;
  // The value found at the rule's field, or undefined when there is none.
  actual: unknown;
  passed: boolean;
}

export interface ConditionResult {
  passed: boolean;
  ruleResults: RuleResult[];
}

// Rule values are typed in as text, so "10000" is read as a number when the data is a number.
function coerceToTypeOf(actual: unknown, text: string): unknown {
  if (typeof actual === 'number' && isNumeric(text)) {
    return Number(text);
  }
  if (typeof actual === 'boolean' && (text === 'true' || text === 'false')) {
    return text === 'true';
  }
  return text;
}

// Amounts may arrive as numeric text, such as "15000". Anything else becomes NaN, and every
// comparison with NaN is false.
function toAmount(value: unknown): number {
  if (typeof value === 'number') {
    return value;
  }
  return typeof value === 'string' && isNumeric(value) ? Number(value) : NaN;
}

function isEmpty(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  );
}

function contains(actual: unknown, text: string): boolean {
  if (typeof actual === 'string') {
    return actual.includes(text);
  }
  return Array.isArray(actual) && actual.some((item) => item === coerceToTypeOf(item, text));
}

const equals = (actual: unknown, text: string) => actual === coerceToTypeOf(actual, text);

const checks: Record<ConditionOperator, (actual: unknown, text: string) => boolean> = {
  equals,
  not_equals: (actual, text) => !equals(actual, text),
  greater_than: (actual, text) => toAmount(actual) > toAmount(text),
  greater_or_equal: (actual, text) => toAmount(actual) >= toAmount(text),
  less_than: (actual, text) => toAmount(actual) < toAmount(text),
  less_or_equal: (actual, text) => toAmount(actual) <= toAmount(text),
  contains,
  is_empty: isEmpty,
  is_not_empty: (actual) => !isEmpty(actual),
};

export function evaluateRule(rule: ConditionRule, context: RunContext): RuleResult {
  const actual = readPath(context, rule.field);
  return { rule, actual, passed: checks[rule.operator](actual, rule.value) };
}

/** Checks the rules against the run's data: `all` needs every rule to pass, `any` just one. */
export function evaluateCondition(
  { match, rules }: ConditionConfig,
  context: RunContext,
): ConditionResult {
  const ruleResults = rules.map((rule) => evaluateRule(rule, context));
  const passed =
    match === 'all'
      ? ruleResults.every((result) => result.passed)
      : ruleResults.some((result) => result.passed);
  return { passed, ruleResults };
}
