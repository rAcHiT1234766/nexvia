import { extractReferences, fillTemplates } from './templates';

describe('extractReferences', () => {
  it('returns the path inside each template, ignoring spaces around it', () => {
    const text = 'Order {{trigger.order.id}} shipped with {{ steps.n_ship1.body.tracking }}';

    expect(extractReferences(text)).toEqual(['trigger.order.id', 'steps.n_ship1.body.tracking']);
  });

  it('ignores text that only looks like a template', () => {
    expect(extractReferences('{{}} {{ order total }} {trigger.id} plain text')).toEqual([]);
  });
});

describe('fillTemplates', () => {
  it('replaces each template with the value for its path', () => {
    expect(fillTemplates('Hi {{trigger.name}}!', (path) => path.toUpperCase())).toBe(
      'Hi TRIGGER.NAME!',
    );
  });
});
