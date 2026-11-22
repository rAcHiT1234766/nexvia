/**
 * @jest-environment jsdom
 */

import { act, renderHook } from '@testing-library/react';

import { withRuleValues } from '@/domain/testing/testWorkflow';
import { invoiceApproval } from '@/samples/invoiceApproval';
import { orderFulfilment } from '@/samples/orderFulfilment';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { useCanvasComparison } from './canvasComparisonContext';
import { CanvasComparisonProvider } from './CanvasComparisonProvider';

const store = () => useWorkflowStore.getState();

function showChangesSinceFirstVersion() {
  const v1 = store().saveVersion();
  const { result } = renderHook(useCanvasComparison, { wrapper: CanvasComparisonProvider });
  act(() => result.current.show(v1?.id ?? ''));
  return result;
}

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  store().loadWorkflow(invoiceApproval);
});

describe('CanvasComparisonProvider', () => {
  it('finds the changed, added and removed steps since a version, as the draft is edited', () => {
    const comparison = showChangesSinceFirstVersion();

    act(() => {
      store().loadWorkflow(withRuleValues(invoiceApproval, '5000'));
      store().onNodesChange([{ type: 'remove', id: 'n_archive_invoice' }]);
      store().addNode('delay', { x: 0, y: 300 });
    });

    const addedId = store().nodes.at(-1)?.id ?? '';
    expect(comparison.current.changeById).toEqual(
      new Map([
        [addedId, 'added'],
        ['n_check_amount', 'changed'],
      ]),
    );
    expect(comparison.current.removedNodes.map((node) => node.id)).toEqual(['n_archive_invoice']);
  });

  it('stops comparing when hidden', () => {
    const comparison = showChangesSinceFirstVersion();

    act(() => comparison.current.hide());

    expect(comparison.current.version).toBeUndefined();
  });

  it("stops comparing when another workflow opens, and doesn't start again on switching back", () => {
    const comparison = showChangesSinceFirstVersion();
    expect(comparison.current.version?.number).toBe(1);

    act(() => store().addWorkflow(orderFulfilment));
    expect(comparison.current.version).toBeUndefined();
    expect(comparison.current.changeById.size).toBe(0);

    act(() => store().openWorkflow(invoiceApproval.id));
    expect(comparison.current.version).toBeUndefined();
  });
});
