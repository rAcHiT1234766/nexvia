import { diffValues } from './diffValues';

describe('diffValues', () => {
  it('lists each changed setting with its path', () => {
    const before = { http: { url: 'https://a.example', headers: [{ key: 'X', value: '1' }] } };
    const after = { http: { url: 'https://b.example', headers: [{ key: 'X', value: '2' }] } };

    expect(diffValues(before, after)).toEqual([
      { path: 'http.url', before: 'https://a.example', after: 'https://b.example' },
      { path: 'http.headers[0].value', before: '1', after: '2' },
    ]);
  });

  it('reports list items without ids as added or removed by position', () => {
    const header = { key: 'Accept', value: 'json' };

    expect(diffValues({ headers: [] }, { headers: [header] })).toEqual([
      { path: 'headers[0]', before: undefined, after: header },
    ]);
    expect(diffValues({ headers: [header] }, { headers: [] })).toEqual([
      { path: 'headers[0]', before: header, after: undefined },
    ]);
  });

  it('matches list items with ids, so removing the first one is a single change', () => {
    const first = { id: 'r1', field: 'trigger.total', value: '10' };
    const second = { id: 'r2', field: 'trigger.tier', value: 'gold' };

    expect(diffValues({ rules: [first, second] }, { rules: [second] })).toEqual([
      { path: 'rules[0]', before: first, after: undefined },
    ]);
    expect(diffValues({ rules: [first] }, { rules: [first, second] })).toEqual([
      { path: 'rules[1]', before: undefined, after: second },
    ]);
  });

  it('ignores the order of keys', () => {
    expect(diffValues({ method: 'GET', url: '/a' }, { url: '/a', method: 'GET' })).toEqual([]);
  });

  it('compares a value that changes shape as a whole', () => {
    expect(diffValues({ value: '10' }, { value: ['10'] })).toEqual([
      { path: 'value', before: '10', after: ['10'] },
    ]);
  });
});
