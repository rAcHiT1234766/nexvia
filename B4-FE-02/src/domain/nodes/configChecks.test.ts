import {
  checkJson,
  checkKeyNames,
  isCronExpression,
  isEmailList,
  isHttpUrl,
  isNumeric,
} from './configChecks';

describe('isHttpUrl', () => {
  it.each([
    'https://api.example.com/orders',
    'http://localhost:3000/hooks',
    'https://api.example.com/orders/{{trigger.order.id}}?expand=lines',
    '{{trigger.callbackUrl}}',
  ])('accepts %s', (url) => {
    expect(isHttpUrl(url)).toBe(true);
  });

  it.each(['api.example.com/orders', 'ftp://files.example.com', 'not a url'])(
    'rejects %s',
    (url) => {
      expect(isHttpUrl(url)).toBe(false);
    },
  );
});

describe('isEmailList', () => {
  it('accepts one or more addresses, and variables in their place', () => {
    expect(isEmailList('ada@example.com')).toBe(true);
    expect(isEmailList('ada@example.com, ops@example.com')).toBe(true);
    expect(isEmailList('{{trigger.customer.email}}')).toBe(true);
  });

  it('rejects text that is not an address', () => {
    expect(isEmailList('ada')).toBe(false);
    expect(isEmailList('ada@example')).toBe(false);
    expect(isEmailList('ada@example.com,')).toBe(false);
  });
});

describe('isCronExpression', () => {
  it('accepts five-field schedules', () => {
    expect(isCronExpression('0 9 * * 1')).toBe(true);
    expect(isCronExpression(' */15 8-18 * * 1-5 ')).toBe(true);
  });

  it('rejects other shapes', () => {
    expect(isCronExpression('0 9 * *')).toBe(false);
    expect(isCronExpression('every monday at 9')).toBe(false);
    expect(isCronExpression('')).toBe(false);
  });
});

describe('isNumeric', () => {
  it('accepts numbers written as text and rejects everything else', () => {
    expect(isNumeric('10000')).toBe(true);
    expect(isNumeric('-2.5')).toBe(true);
    expect(isNumeric('ten')).toBe(false);
    expect(isNumeric(' ')).toBe(false);
  });
});

describe('checkJson', () => {
  it('lets empty text through, since it means "no data"', () => {
    expect(checkJson('body', 'The body', '  ')).toBeNull();
  });

  it('accepts valid JSON, including templates inside strings', () => {
    expect(checkJson('body', 'The body', '{"amount": "{{trigger.amount}}"}')).toBeNull();
  });

  it('explains what is wrong with invalid JSON', () => {
    const issue = checkJson('body', 'The body', '{"amount": }');

    expect(issue?.field).toBe('body');
    expect(issue?.message).toMatch(/^The body isn't valid JSON: /);
  });
});

describe('checkKeyNames', () => {
  it('points at each row that has a value but no name', () => {
    const rows = [
      { key: 'Accept', value: 'application/json' },
      { key: ' ', value: 'x' },
    ];

    expect(checkKeyNames('http.headers', rows, 'header')).toEqual([
      { field: 'http.headers.1.key', message: 'Name this header, or remove it.' },
    ]);
  });
});
