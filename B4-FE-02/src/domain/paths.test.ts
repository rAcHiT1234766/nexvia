import { listPaths } from './paths';

describe('listPaths', () => {
  it('lists nested object paths with parents before children', () => {
    const payload = { order: { id: 'ORD-1', total: 120 }, customer: { email: 'a@example.com' } };

    expect(listPaths(payload)).toEqual([
      'order',
      'order.id',
      'order.total',
      'customer',
      'customer.email',
    ]);
  });

  it('describes arrays by their first item', () => {
    const payload = {
      items: [
        { sku: 'A-1', qty: 2 },
        { sku: 'B-2', qty: 1 },
      ],
      tags: [],
    };

    expect(listPaths(payload)).toEqual(['items', 'items.0', 'items.0.sku', 'items.0.qty', 'tags']);
  });

  it('skips keys that a template path could not reference', () => {
    expect(
      listPaths({ first_name: 'Ada', 'content-type': 'json', 'last name': 'L', 'a.b': 1 }),
    ).toEqual(['first_name']);
  });

  it('returns nothing for plain values', () => {
    expect(listPaths('text')).toEqual([]);
    expect(listPaths(null)).toEqual([]);
    expect(listPaths(42)).toEqual([]);
  });
});
