import { ruleFromExpression } from './ruleFromExpression';

describe('ruleFromExpression', () => {
  it.each([
    ['${amount > 10000}', 'trigger.amount', 'greater_than', '10000'],
    ['${amount >= 10000}', 'trigger.amount', 'greater_or_equal', '10000'],
    ['${amount < 0.5}', 'trigger.amount', 'less_than', '0.5'],
    ['${amount <= -1}', 'trigger.amount', 'less_or_equal', '-1'],
    ["${tier == 'gold'}", 'trigger.tier', 'equals', 'gold'],
    ['#{ order.status != "cancelled" }', 'trigger.order.status', 'not_equals', 'cancelled'],
    ['${isUrgent == true}', 'trigger.isUrgent', 'equals', 'true'],
  ])('turns %s into a rule', (expression, field, operator, value) => {
    expect(ruleFromExpression(expression)).toMatchObject({
      field,
      operator,
      value,
    });
  });

  it.each([
    ['two comparisons', '${amount > 100 && vip}'],
    ['a comparison with another variable', '${amount > limit}'],
    ['a FEEL expression', '= amount > 10000'],
    ['a method call', '${order.isPaid()}'],
  ])('leaves out %s', (_description, expression) => {
    expect(ruleFromExpression(expression)).toBeUndefined();
  });
});
