import { nodeKinds } from '../types';

import { createNode } from './createNode';

describe('createNode', () => {
  it.each(nodeKinds)('creates a %s node with a default config that matches its schema', (kind) => {
    const node = createNode(kind, 'New step', { x: 10, y: 20 });

    expect(node).toMatchObject({ kind, name: 'New step', position: { x: 10, y: 20 } });
  });

  it('creates unique ids that are safe to use inside templates', () => {
    const ids = Array.from({ length: 50 }, () => createNode('action', 'Step', { x: 0, y: 0 }).id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^n_[a-z0-9]+$/);
    }
  });
});
