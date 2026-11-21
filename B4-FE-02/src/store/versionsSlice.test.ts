/**
 * @jest-environment jsdom
 */

import type { ConditionConfig } from '@/domain/nodes/condition';
import { MAX_VERSIONS } from '@/domain/versioning/version';
import { invoiceApproval } from '@/samples/invoiceApproval';
import { orderFulfilment } from '@/samples/orderFulfilment';

import { useWorkflowStore } from './useWorkflowStore';
import { toWorkflow } from './workflowMapping';

const store = () => useWorkflowStore.getState();
const history = () => store().versionsByWorkflowId[store().meta.id] ?? [];

function setAmountLimit(value: string) {
  const node = store().nodes.find((candidate) => candidate.id === 'n_check_amount');
  if (node?.data.kind !== 'condition') {
    throw new Error('The invoice sample has no amount check');
  }
  const config: ConditionConfig = {
    ...node.data.config,
    rules: node.data.config.rules.map((rule) => ({ ...rule, value })),
  };
  store().updateNodeData(node.id, { ...node.data, config });
}

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  store().loadWorkflow(invoiceApproval);
});

describe('saveVersion', () => {
  it('numbers versions and keeps an optional message', () => {
    store().saveVersion('  First draft  ');
    store().updateWorkflowMeta({ name: 'Invoice sign-off' });
    store().saveVersion();

    expect(history()).toMatchObject([
      { number: 1, message: 'First draft', snapshot: { name: 'Invoice approval' } },
      { number: 2, message: undefined, snapshot: { name: 'Invoice sign-off' } },
    ]);
  });

  it('refuses to save when nothing changed since the latest version', () => {
    store().saveVersion();

    expect(store().saveVersion()).toBeNull();
    expect(history()).toHaveLength(1);
  });

  it('refuses to save an empty workflow as the first version', () => {
    useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);

    expect(store().saveVersion()).toBeNull();
  });

  it(`keeps only the latest ${MAX_VERSIONS} versions`, () => {
    for (let count = 1; count <= MAX_VERSIONS + 1; count += 1) {
      store().updateWorkflowMeta({ name: `Name ${count}` });
      store().saveVersion();
    }

    expect(history()).toHaveLength(MAX_VERSIONS);
    expect(history()[0]?.number).toBe(2);
  });

  it('keeps a separate history for each workflow', () => {
    store().saveVersion();
    store().loadWorkflow(orderFulfilment);

    expect(history()).toEqual([]);

    store().loadWorkflow(invoiceApproval);
    expect(history()).toHaveLength(1);
  });
});

describe('rollbackTo', () => {
  it('restores the canvas exactly and records the rollback as a new version (AC-4b)', () => {
    const v1 = store().saveVersion();
    setAmountLimit('5000');
    store().saveVersion();

    const v3 = store().rollbackTo(v1?.id ?? '');

    expect(toWorkflow(store())).toEqual(invoiceApproval);
    expect(v3).toMatchObject({ number: 3, message: 'Rolled back to v1' });
    expect(history().map((version) => version.number)).toEqual([1, 2, 3]);
  });

  it('only discards unsaved changes when restoring the latest version', () => {
    const v1 = store().saveVersion();
    setAmountLimit('5000');

    expect(store().rollbackTo(v1?.id ?? '')).toBeNull();
    expect(toWorkflow(store())).toEqual(invoiceApproval);
    expect(history()).toHaveLength(1);
  });

  it('does nothing for a version of another workflow', () => {
    const v1 = store().saveVersion();
    store().loadWorkflow(orderFulfilment);

    expect(store().rollbackTo(v1?.id ?? '')).toBeNull();
    expect(store().meta.id).toBe(orderFulfilment.id);
  });
});
