import { createId } from '@/lib/ids';

import type { ConditionRule } from '../nodes/condition';
import type { ConditionOperator } from '../nodes/conditionOperators';

const operators = new Map<string, ConditionOperator>([
  ['==', 'equals'],
  ['!=', 'not_equals'],
  ['>', 'greater_than'],
  ['>=', 'greater_or_equal'],
  ['<', 'less_than'],
  ['<=', 'less_or_equal'],
]);

// One comparison of a variable with a number, a quoted string or a boolean, written the way
// Camunda 7 does: ${amount > 10000} or #{tier == 'gold'}.
const SIMPLE_EXPRESSION =
  /^[$#]\{\s*([A-Za-z_][\w.]*)\s*(==|!=|>=|<=|>|<)\s*(-?\d+(?:\.\d+)?|'[^']*'|"[^"]*"|true|false)\s*\}$/;

/**
 * Turns a simple BPMN condition such as `${amount > 10000}` into a rule, or returns undefined
 * for anything more complex. Process variables arrive with the start event, so they become
 * trigger fields.
 */
export function ruleFromExpression(expression: string): ConditionRule | undefined {
  const [, variable, symbol = '', value = ''] = SIMPLE_EXPRESSION.exec(expression.trim()) ?? [];
  const operator = operators.get(symbol);
  if (!variable || !operator) {
    return undefined;
  }
  const isQuoted = value.startsWith("'") || value.startsWith('"');
  return {
    id: createId('r'),
    field: `trigger.${variable}`,
    operator,
    value: isQuoted ? value.slice(1, -1) : value,
  };
}
