import { invoiceApproval } from '@/samples/invoiceApproval';

import { testEdge, testNode, testWorkflow } from '../testing/testWorkflow';
import type { Workflow, WorkflowNode } from '../types';

import { diffWorkflows, hasDifferences } from './diffWorkflows';

function updateNode(workflow: Workflow, id: string, update: (node: WorkflowNode) => WorkflowNode) {
  return {
    ...workflow,
    nodes: workflow.nodes.map((node) => (node.id === id ? update(node) : node)),
  };
}

const withRuleValue = (value: string) => (node: WorkflowNode) =>
  node.kind === 'condition'
    ? {
        ...node,
        config: {
          ...node.config,
          rules: node.config.rules.map((rule) => ({ ...rule, value })),
        },
      }
    : node;

describe('diffWorkflows', () => {
  it('finds exactly one change after a condition value is edited (AC-4a)', () => {
    const edited = updateNode(invoiceApproval, 'n_check_amount', withRuleValue('5000'));

    expect(diffWorkflows(invoiceApproval, edited)).toEqual({
      workflowChanges: [],
      addedNodes: [],
      removedNodes: [],
      changedNodes: [
        {
          node: expect.objectContaining({ id: 'n_check_amount' }) as unknown,
          changes: [{ path: 'rules[0].value', before: '10000', after: '5000' }],
        },
      ],
      movedNodes: [],
      addedEdges: [],
      removedEdges: [],
    });
  });

  it('finds added, removed and moved steps', () => {
    const before = testWorkflow([testNode('start', 'trigger'), testNode('old', 'delay')]);
    const after = updateNode(
      testWorkflow([testNode('start', 'trigger'), testNode('new', 'action')]),
      'start',
      (node) => ({ ...node, position: { x: 40, y: 0 } }),
    );

    const diff = diffWorkflows(before, after);

    expect(diff.addedNodes.map((node) => node.id)).toEqual(['new']);
    expect(diff.removedNodes.map((node) => node.id)).toEqual(['old']);
    expect(diff.movedNodes.map((node) => node.id)).toEqual(['start']);
    expect(diff.changedNodes).toEqual([]);
  });

  it('matches connections by what they join, not by their ids', () => {
    const nodes = [testNode('start', 'trigger'), testNode('a', 'delay'), testNode('b', 'delay')];
    const before = testWorkflow(nodes, [testEdge('start', 'a')]);
    const redrawn = testWorkflow(nodes, [{ ...testEdge('start', 'a'), id: 'e_redrawn' }]);
    const rerouted = testWorkflow(nodes, [testEdge('start', 'b')]);

    expect(hasDifferences(diffWorkflows(before, redrawn))).toBe(false);
    expect(diffWorkflows(before, rerouted)).toMatchObject({
      addedEdges: [{ source: 'start', target: 'b' }],
      removedEdges: [{ source: 'start', target: 'a' }],
    });
  });

  it('reports changes to the workflow name, and treats a blank description as missing', () => {
    const before = { ...invoiceApproval, description: undefined };
    const after = { ...invoiceApproval, name: 'Invoice sign-off', description: '' };

    expect(diffWorkflows(before, after).workflowChanges).toEqual([
      { path: 'name', before: 'Invoice approval', after: 'Invoice sign-off' },
    ]);
  });

  it('finds no differences when only the order of steps and connections changed', () => {
    const reordered = {
      ...invoiceApproval,
      nodes: [...invoiceApproval.nodes].reverse(),
      edges: [...invoiceApproval.edges].reverse(),
    };

    expect(hasDifferences(diffWorkflows(invoiceApproval, reordered))).toBe(false);
  });
});
