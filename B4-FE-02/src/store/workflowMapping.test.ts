import { createNode } from '@/domain/nodes/createNode';
import type { Workflow } from '@/domain/types';

import { fromWorkflow, toWorkflow } from './workflowMapping';

const workflow: Workflow = {
  id: 'wf_test',
  name: 'Order check',
  description: 'Routes large orders to sales.',
  nodes: [
    { ...createNode('trigger', 'Order placed', { x: 0, y: 0 }), id: 'n_start' },
    { ...createNode('condition', 'Large order?', { x: 260, y: 0 }), id: 'n_check' },
    {
      ...createNode('action', 'Notify sales', { x: 520, y: -80 }),
      id: 'n_notify',
      description: 'Emails the sales team.',
    },
  ],
  edges: [
    { id: 'e_start', source: 'n_start', target: 'n_check', sourceHandle: 'out' },
    { id: 'e_yes', source: 'n_check', target: 'n_notify', sourceHandle: 'true' },
  ],
};

describe('workflow mapping', () => {
  it('round-trips a workflow through React Flow nodes and edges unchanged', () => {
    expect(toWorkflow(fromWorkflow(workflow))).toEqual(workflow);
  });

  it('leaves canvas-only state out of the domain workflow', () => {
    const graph = fromWorkflow(workflow);
    const touchedByCanvas = {
      ...graph,
      nodes: graph.nodes.map((node) => ({
        ...node,
        selected: true,
        dragging: false,
        measured: { width: 240, height: 80 },
      })),
      edges: graph.edges.map((edge) => ({ ...edge, selected: true, animated: true })),
    };

    expect(toWorkflow(touchedByCanvas)).toEqual(workflow);
  });
});
