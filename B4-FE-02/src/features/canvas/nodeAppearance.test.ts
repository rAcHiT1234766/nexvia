import type { ConditionRule } from '@/domain/nodes/condition';
import { nodeDefinitions } from '@/domain/nodes/registry';

import { summarizeNode } from './nodeAppearance';

const defaults = {
  trigger: nodeDefinitions.trigger.createDefaultConfig(),
  action: nodeDefinitions.action.createDefaultConfig(),
  delay: nodeDefinitions.delay.createDefaultConfig(),
};

describe('summarizeNode', () => {
  it('shows the method and URL of an HTTP request', () => {
    const http = { ...defaults.action.http, method: 'POST' as const, url: '/api/orders' };

    expect(summarizeNode({ kind: 'action', config: { ...defaults.action, http } })).toBe(
      'POST /api/orders',
    );
  });

  it('shows how long a delay waits, in the singular for one', () => {
    const delay = { ...defaults.delay, mode: 'duration' as const, unit: 'days' as const };

    expect(summarizeNode({ kind: 'delay', config: { ...delay, amount: 2 } })).toBe('Wait 2 days');
    expect(summarizeNode({ kind: 'delay', config: { ...delay, amount: 1 } })).toBe('Wait 1 day');
  });

  it("shows a condition's first rule and how many more it has", () => {
    const rules: ConditionRule[] = [
      { id: 'rule_total', field: 'order.total', operator: 'greater_than', value: '10000' },
      { id: 'rule_notes', field: 'order.notes', operator: 'is_empty', value: '' },
    ];

    expect(summarizeNode({ kind: 'condition', config: { match: 'any', rules } })).toBe(
      'order.total > 10000 or 1 more',
    );
    expect(summarizeNode({ kind: 'condition', config: { match: 'all', rules: [] } })).toBe(
      'No rules yet',
    );
  });

  it('says which setting a new step still needs', () => {
    const webhook = { ...defaults.trigger, triggerType: 'webhook' as const, eventName: '' };
    const email = { ...defaults.action, actionType: 'send_email' as const };

    expect(summarizeNode({ kind: 'trigger', config: webhook })).toBe('Webhook (no name)');
    expect(summarizeNode({ kind: 'action', config: email })).toBe('Email (no recipient)');
  });
});
