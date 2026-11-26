import { invoiceApproval } from '@/samples/invoiceApproval';

import { testEdge, testNode, testWorkflow } from '../testing/testWorkflow';
import type { Workflow } from '../types';

import type { WorkflowSpec } from './specSchema';
import { toSpec } from './toSpec';

const EXPORTED_AT = '2026-11-21T10:15:00.000Z';

function exportSpec(workflow: Workflow): WorkflowSpec {
  const result = toSpec(workflow, EXPORTED_AT);
  if (!result.ok) {
    throw new Error(result.errors.join('\n'));
  }
  return result.spec;
}

const specNode = (spec: WorkflowSpec, id: string) => spec.nodes.find((node) => node.id === id);

describe('toSpec', () => {
  it('describes the workflow with its entry node and version', () => {
    expect(exportSpec(invoiceApproval)).toMatchObject({
      specVersion: '1.1.0',
      id: 'sample_invoice_approval',
      name: 'Invoice approval',
      exportedAt: EXPORTED_AT,
      entryNodeId: 'n_invoice_received',
    });
  });

  it('records the saved version the workflow matches, and leaves it out otherwise', () => {
    const saved = toSpec(invoiceApproval, EXPORTED_AT, 3);

    expect(saved.ok && saved.spec.version).toBe(3);
    expect(exportSpec(invoiceApproval).version).toBeUndefined();
  });

  it('turns edges into next: one target, a target per branch, or null at the end', () => {
    const spec = exportSpec(invoiceApproval);

    expect(specNode(spec, 'n_invoice_received')?.next).toBe('n_check_amount');
    expect(specNode(spec, 'n_check_amount')?.next).toEqual({
      true: 'n_request_approval',
      false: 'n_prepare_transfer',
    });
    expect(specNode(spec, 'n_archive_invoice')?.next).toBeNull();
  });

  it('orders nodes from the trigger, Yes before No, however they were drawn', () => {
    // start -> check -(yes)-> approve -> archive
    //               -(no)--> reject
    const nodes = [
      testNode('reject', 'delay'),
      testNode('archive', 'delay'),
      testNode('approve', 'delay'),
      testNode('check', 'condition', {
        rules: [{ id: 'r1', field: 'trigger.total', operator: 'is_not_empty', value: '' }],
      }),
      testNode('start', 'trigger'),
    ];
    const edges = [
      testEdge('approve', 'archive'),
      testEdge('check', 'reject', 'false'),
      testEdge('check', 'approve', 'true'),
      testEdge('start', 'check'),
    ];
    const spec = exportSpec(testWorkflow(nodes, edges));

    expect(spec.nodes.map((node) => node.id)).toEqual([
      'start',
      'check',
      'approve',
      'reject',
      'archive',
    ]);
    expect(exportSpec(testWorkflow([...nodes].reverse(), [...edges].reverse()))).toEqual(spec);
  });

  it('lists nodes the trigger cannot reach last, by id', () => {
    const nodes = [
      testNode('wait_b', 'delay'),
      testNode('start', 'trigger'),
      testNode('wait_a', 'delay'),
      testNode('wait_c', 'delay'),
    ];
    const spec = exportSpec(testWorkflow(nodes, [testEdge('start', 'wait_c')]));

    expect(spec.nodes.map((node) => node.id)).toEqual(['start', 'wait_c', 'wait_a', 'wait_b']);
  });

  it('leaves out design-time data and the settings of unchosen types', () => {
    const spec = exportSpec(invoiceApproval);

    expect(specNode(spec, 'n_invoice_received')?.config).toEqual({
      triggerType: 'event',
      eventName: 'invoice.received',
    });
    expect(specNode(spec, 'n_request_approval')?.config).toEqual({
      actionType: 'send_email',
      email: expect.any(Object) as unknown,
    });
    expect(JSON.stringify(spec)).not.toMatch(/samplePayload|mockResponse|"position"|r_amount/);
  });

  it('exports rule values as numbers or booleans when they look like them', () => {
    const check = testNode('check', 'condition', {
      match: 'any',
      rules: [
        { id: 'r1', field: 'trigger.total', operator: 'greater_than', value: '10000' },
        { id: 'r2', field: 'trigger.paid', operator: 'equals', value: 'true' },
        { id: 'r3', field: 'trigger.tier', operator: 'equals', value: 'gold' },
        { id: 'r4', field: 'trigger.note', operator: 'is_empty', value: '' },
      ],
    });
    const spec = exportSpec(testWorkflow([testNode('start', 'trigger'), check]));

    expect(specNode(spec, 'check')?.config).toEqual({
      match: 'any',
      rules: [
        { field: 'trigger.total', operator: 'greater_than', value: 10000 },
        { field: 'trigger.paid', operator: 'equals', value: true },
        { field: 'trigger.tier', operator: 'equals', value: 'gold' },
        { field: 'trigger.note', operator: 'is_empty' },
      ],
    });
  });

  it('keeps positions apart in the layout, rounded to whole pixels', () => {
    const start = { ...testNode('start', 'trigger'), position: { x: 10.4, y: -20.6 } };

    expect(exportSpec(testWorkflow([start])).layout).toEqual({ start: { x: 10, y: -21 } });
  });

  it('explains what stops a workflow from being exported', () => {
    const wait = testNode('wait', 'delay', { amount: null });

    expect(toSpec(testWorkflow([wait]), EXPORTED_AT)).toEqual({
      ok: false,
      errors: [
        'entryNodeId: Too small: expected string to have >=1 characters',
        'nodes[0].config.amount: Too small: expected number to be >=1',
      ],
    });
  });
});
