import type { ConditionRule } from '../nodes/condition';
import type { ConditionOperator } from '../nodes/conditionOperators';

import { evaluateCondition, evaluateRule } from './evaluateCondition';
import type { RunContext } from './types';

const context: RunContext = {
  trigger: {
    order: { total: 15000, totalText: '15000', paid: true, tier: 'gold', note: '', items: [] },
    tags: ['vip', 'eu'],
    customer: null,
  },
  steps: { n_stock: { body: { quantity: 3 } } },
};

const rule = (field: string, operator: ConditionOperator, value = ''): ConditionRule => ({
  id: 'r1',
  field,
  operator,
  value,
});

const passes = (field: string, operator: ConditionOperator, value?: string) =>
  evaluateRule(rule(field, operator, value), context).passed;

describe('evaluateRule', () => {
  it('compares amounts as numbers, including amounts sent as text', () => {
    expect(passes('trigger.order.total', 'greater_than', '10000')).toBe(true);
    expect(passes('trigger.order.totalText', 'greater_than', '10000')).toBe(true);
    expect(passes('trigger.order.total', 'less_than', '10000')).toBe(false);
    expect(passes('trigger.order.total', 'greater_or_equal', '15000')).toBe(true);
    expect(passes('trigger.order.total', 'less_or_equal', '14999')).toBe(false);
    expect(passes('steps.n_stock.body.quantity', 'greater_than', '0')).toBe(true);
  });

  it('never treats missing data or words as amounts', () => {
    expect(passes('trigger.order.missing', 'less_than', '10')).toBe(false);
    expect(passes('trigger.order.missing', 'greater_or_equal', '-10')).toBe(false);
    expect(passes('trigger.order.tier', 'less_than', '10')).toBe(false);
    expect(passes('trigger.customer', 'greater_than', '-1')).toBe(false);
  });

  it('reads the value as the type of the data it is compared with', () => {
    expect(passes('trigger.order.total', 'equals', '15000')).toBe(true);
    expect(passes('trigger.order.totalText', 'equals', '15000')).toBe(true);
    expect(passes('trigger.order.paid', 'equals', 'true')).toBe(true);
    expect(passes('trigger.order.tier', 'equals', 'gold')).toBe(true);
    expect(passes('trigger.order.tier', 'equals', 'Gold')).toBe(false);
    expect(passes('trigger.order.tier', 'not_equals', 'silver')).toBe(true);
    expect(passes('trigger.order.paid', 'not_equals', 'true')).toBe(false);
  });

  it('looks for text inside text and for items inside lists', () => {
    expect(passes('trigger.order.tier', 'contains', 'ol')).toBe(true);
    expect(passes('trigger.tags', 'contains', 'vip')).toBe(true);
    expect(passes('trigger.tags', 'contains', 'us')).toBe(false);
    expect(passes('trigger.order.total', 'contains', '15')).toBe(false);
  });

  it('counts missing values, null, empty text and empty lists as empty', () => {
    for (const field of ['trigger.missing', 'trigger.customer', 'trigger.order.note']) {
      expect(passes(field, 'is_empty')).toBe(true);
    }
    expect(passes('trigger.order.items', 'is_empty')).toBe(true);
    expect(passes('trigger.order.tier', 'is_not_empty')).toBe(true);
    expect(passes('trigger.order.note', 'is_not_empty')).toBe(false);
  });

  it('returns the value it found so the result can be explained', () => {
    expect(evaluateRule(rule('trigger.order.total', 'greater_than', '10000'), context)).toEqual({
      rule: rule('trigger.order.total', 'greater_than', '10000'),
      actual: 15000,
      passed: true,
    });
  });
});

describe('evaluateCondition', () => {
  const rules = [
    rule('trigger.order.total', 'greater_than', '10000'),
    rule('trigger.order.tier', 'equals', 'silver'),
  ];

  it('needs every rule to pass when matching all', () => {
    const result = evaluateCondition({ match: 'all', rules }, context);

    expect(result.passed).toBe(false);
    expect(result.ruleResults.map((ruleResult) => ruleResult.passed)).toEqual([true, false]);
  });

  it('needs one rule to pass when matching any', () => {
    expect(evaluateCondition({ match: 'any', rules }, context).passed).toBe(true);
    expect(evaluateCondition({ match: 'any', rules: rules.slice(1) }, context).passed).toBe(false);
  });
});
