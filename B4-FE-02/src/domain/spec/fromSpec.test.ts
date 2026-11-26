import { sampleWorkflows } from '@/samples';
import { invoiceApproval } from '@/samples/invoiceApproval';

import { layoutWorkflow } from '../layout';
import type { Workflow } from '../types';

import { fromSpec } from './fromSpec';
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

function importSpec(input: unknown): Workflow {
  const result = fromSpec(input);
  if (!result.ok) {
    throw new Error(result.errors.join('\n'));
  }
  return result.workflow;
}

const invoiceSpec = exportSpec(invoiceApproval);

describe('fromSpec', () => {
  it.each(sampleWorkflows.map((sample) => [sample.name, sample] as const))(
    'gives back the same export after importing the %s sample (AC-6b)',
    (_name, sample) => {
      const spec = exportSpec(sample);

      expect(exportSpec(importSpec(spec))).toEqual(spec);
    },
  );

  it('rebuilds the connections, including condition branches', () => {
    const { edges } = importSpec(invoiceSpec);
    const links = edges.map((edge) => `${edge.source} -${edge.sourceHandle}-> ${edge.target}`);

    expect(links).toEqual(
      expect.arrayContaining([
        'n_check_amount -true-> n_request_approval',
        'n_check_amount -false-> n_prepare_transfer',
      ]),
    );
    expect(edges).toHaveLength(invoiceApproval.edges.length);
  });

  it('fills design-time settings, such as test data, with defaults', () => {
    const trigger = importSpec(invoiceSpec).nodes.find((node) => node.kind === 'trigger');

    expect(trigger?.config).toEqual({
      triggerType: 'event',
      eventName: 'invoice.received',
      cron: '',
      samplePayload: '{}',
    });
  });

  it('lays the steps out as Tidy up would when the file has no layout', () => {
    const workflow = importSpec({ ...invoiceSpec, layout: undefined });
    const tidyPositions = layoutWorkflow(workflow, new Map());

    expect(workflow.nodes.map((node) => node.position)).toEqual(
      workflow.nodes.map((node) => tidyPositions.get(node.id)),
    );
  });

  const [firstNode, secondNode] = invoiceSpec.nodes;
  it.each([
    ['text that is not a spec', 'hello', ['Invalid input: expected object, received string']],
    [
      'another spec version',
      { ...invoiceSpec, specVersion: '2.0.0' },
      ['specVersion: FlowCanvas reads spec versions 1.0.0 and 1.1.0.'],
    ],
    [
      'a missing name',
      { ...invoiceSpec, name: undefined },
      ['name: Invalid input: expected string, received undefined'],
    ],
    [
      'an entry node that is not a trigger',
      { ...invoiceSpec, entryNodeId: 'n_check_amount' },
      ['entryNodeId: The entry node "n_check_amount" is a condition, but it must be a trigger.'],
    ],
    [
      'a next that points nowhere',
      { ...invoiceSpec, nodes: [{ ...firstNode, next: 'n_gone' }, ...invoiceSpec.nodes.slice(1)] },
      ['nodes[0].next: "n_gone" isn\'t one of the nodes.'],
    ],
    [
      'two nodes with the same id',
      { ...invoiceSpec, nodes: [...invoiceSpec.nodes, secondNode] },
      ['nodes[6].id: "n_check_amount" is used by more than one node.'],
    ],
  ])('explains why it cannot import %s', (_case, input, errors) => {
    expect(fromSpec(input)).toEqual({ ok: false, errors });
  });
});
