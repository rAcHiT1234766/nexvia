import { actionDefinition, type ActionConfig } from './action';
import { conditionDefinition, type ConditionRule } from './condition';
import type { ConfigIssue } from './configChecks';
import { createNode } from './createNode';
import { delayDefinition, type DelayConfig } from './delay';
import { validateNodeConfig } from './registry';
import { triggerDefinition, type TriggerConfig } from './trigger';

const fieldsOf = (issues: ConfigIssue[]) => issues.map((issue) => issue.field);

describe('validateNodeConfig', () => {
  it.each([
    ['trigger', []],
    ['condition', ['rules.0.field', 'rules.0.value']],
    ['action', ['http.url']],
    ['delay', []],
  ] as const)('lists what a new %s node still needs', (kind, expectedFields) => {
    const node = createNode(kind, 'New node', { x: 0, y: 0 });

    expect(fieldsOf(validateNodeConfig(node))).toEqual(expectedFields);
  });
});

describe('trigger settings', () => {
  const validate = (changes: Partial<TriggerConfig>) =>
    fieldsOf(
      triggerDefinition.validateConfig({ ...triggerDefinition.createDefaultConfig(), ...changes }),
    );

  it('needs a name for webhook and event triggers, and a schedule for scheduled ones', () => {
    expect(validate({ triggerType: 'webhook' })).toEqual(['eventName']);
    expect(validate({ triggerType: 'event', eventName: 'invoice.received' })).toEqual([]);
    expect(validate({ triggerType: 'schedule', cron: 'mondays' })).toEqual(['cron']);
    expect(validate({ triggerType: 'schedule', cron: '0 9 * * 1' })).toEqual([]);
  });

  it('ignores the fields of trigger types that are not chosen', () => {
    expect(validate({ triggerType: 'manual', cron: 'not a schedule' })).toEqual([]);
  });

  it('rejects a sample payload that is not valid JSON', () => {
    expect(validate({ samplePayload: '{"order": ' })).toEqual(['samplePayload']);
  });
});

describe('condition settings', () => {
  const validate = (rules: ConditionRule[]) =>
    fieldsOf(conditionDefinition.validateConfig({ match: 'all', rules }));
  const rule = (changes: Partial<ConditionRule>): ConditionRule => ({
    id: 'r_1',
    field: 'trigger.invoice.amount',
    operator: 'equals',
    value: '10000',
    ...changes,
  });

  it('needs at least one rule', () => {
    expect(validate([])).toEqual(['rules']);
  });

  it('accepts complete rules, and emptiness checks without a value', () => {
    expect(validate([rule({}), rule({ id: 'r_2', operator: 'is_empty', value: '' })])).toEqual([]);
  });

  it('needs a number for comparisons like greater than', () => {
    expect(validate([rule({ operator: 'greater_than', value: 'lots' })])).toEqual([
      'rules.0.value',
    ]);
  });
});

describe('action settings', () => {
  const defaults = actionDefinition.createDefaultConfig();
  const validate = (config: ActionConfig) => fieldsOf(actionDefinition.validateConfig(config));
  const httpWith = (changes: Partial<ActionConfig['http']>): ActionConfig => ({
    ...defaults,
    http: { ...defaults.http, url: 'https://api.example.com/orders', ...changes },
  });

  it('checks the URL, header names and body of an HTTP request', () => {
    const config = httpWith({
      url: 'api.example.com',
      headers: [{ key: '', value: 'x' }],
      body: '{"amount": }',
    });

    expect(validate(config)).toEqual(['http.url', 'http.body', 'http.headers.0.key']);
  });

  it('only checks the settings of the chosen action type', () => {
    const config: ActionConfig = {
      ...defaults,
      actionType: 'send_email',
      email: { to: '{{trigger.customer.email}}', subject: 'Order shipped', body: '' },
    };

    expect(validate(config)).toEqual([]);
  });

  it('needs a record type, ID and at least one field to update a record', () => {
    expect(validate({ ...defaults, actionType: 'update_record' })).toEqual([
      'record.entity',
      'record.recordId',
      'record.fields',
    ]);
  });

  it('checks the mock response status range and body', () => {
    const withMock = (status: number | null, body: string) =>
      validate({ ...httpWith({}), mockResponse: { status, body } });

    expect(withMock(204, '')).toEqual([]);
    expect(withMock(null, '{}')).toEqual(['mockResponse.status']);
    expect(withMock(700, '{}')).toEqual(['mockResponse.status']);
    expect(withMock(500, '{oops}')).toEqual(['mockResponse.body']);
  });
});

describe('delay settings', () => {
  const validate = (changes: Partial<DelayConfig>) =>
    fieldsOf(
      delayDefinition.validateConfig({ ...delayDefinition.createDefaultConfig(), ...changes }),
    );

  it('needs a whole, positive amount for a duration', () => {
    expect(validate({ amount: null })).toEqual(['amount']);
    expect(validate({ amount: 0 })).toEqual(['amount']);
    expect(validate({ amount: 1.5 })).toEqual(['amount']);
    expect(validate({ amount: 3 })).toEqual([]);
  });

  it('needs a valid date when waiting until a moment', () => {
    expect(validate({ mode: 'until', until: '' })).toEqual(['until']);
    expect(validate({ mode: 'until', until: 'next week' })).toEqual(['until']);
    expect(validate({ mode: 'until', until: '2026-12-01T09:00:00.000Z' })).toEqual([]);
  });
});
