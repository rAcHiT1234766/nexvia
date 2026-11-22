/**
 * @jest-environment jsdom
 */

import { ReactFlowProvider } from '@xyflow/react';
import { act, renderHook } from '@testing-library/react';

import { toSpec } from '@/domain/spec/toSpec';
import { answerConfirmation, useConfirmStore } from '@/lib/confirm';
import { useToastStore } from '@/lib/toast';
import { invoiceApproval } from '@/samples/invoiceApproval';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { useImportWorkflow } from './useImportWorkflow';

// Answers the question about replacing a draft, when there is one.
async function importText(fileName: string, text: string, answer = true) {
  const { result } = renderHook(useImportWorkflow, { wrapper: ReactFlowProvider });
  await act(async () => {
    const imported = result.current(fileName, text);
    answerConfirmation(answer);
    await imported;
  });
}

const lastToast = () => useToastStore.getState().toasts.at(-1)?.message;

const invoiceSpec = toSpec(invoiceApproval, '2026-11-21T10:15:00.000Z');
const invoiceJson = JSON.stringify(invoiceSpec.ok ? invoiceSpec.spec : null);

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  useToastStore.setState({ toasts: [] });
  useConfirmStore.setState({ pending: null });
});

const unsupportedParts = ['parallelGateway', 'subProcess', 'boundaryEvent', 'inclusiveGateway']
  .map((type) => `<${type} id="${type}" name="${type === 'boundaryEvent' ? '' : type}" />`)
  .join('');
const orderBpmn = `<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL">
  <process id="p" name="Order handling"><startEvent id="s" />${unsupportedParts}</process>
</definitions>`;

describe('useImportWorkflow', () => {
  it('loads a valid file and says so', async () => {
    await importText('invoice-approval.json', invoiceJson);

    expect(useWorkflowStore.getState().meta.name).toBe('Invoice approval');
    expect(useWorkflowStore.getState().nodes).toHaveLength(invoiceApproval.nodes.length);
    expect(lastToast()).toBe('Imported "Invoice approval".');
  });

  it('imports a BPMN file and names a few of the parts it left out', async () => {
    await importText('order-handling.bpmn', orderBpmn);

    expect(useWorkflowStore.getState().nodes).toHaveLength(1);
    expect(lastToast()).toBe(
      `Imported "Order handling". FlowCanvas can't run some parts, so they were left out: parallel gateway "parallelGateway", sub process "subProcess", boundary event and 1 more.`,
    );
  });

  it("explains a BPMN file that isn't valid XML", async () => {
    await importText('broken.BPMN', '<definitions>');

    expect(lastToast()).toBe("Couldn't import broken.BPMN. It isn't valid XML.");
  });

  it('explains a file that is not JSON without changing the workflow', async () => {
    await importText('notes.json', 'not json');

    expect(useWorkflowStore.getState().nodes).toHaveLength(0);
    expect(lastToast()).toMatch(/^Couldn't import notes\.json\. It isn't valid JSON: /);
  });

  it('shows the first problem in a file that does not match the spec and counts the rest', async () => {
    await importText('old.json', JSON.stringify({ specVersion: '0.9.0', nodes: 'none' }));

    expect(lastToast()).toBe(
      "Couldn't import old.json. specVersion: FlowCanvas reads spec versions 1.0.0 and 1.1.0. (and 5 more problems)",
    );
  });

  it('opens an imported workflow next to the current one without asking', async () => {
    useWorkflowStore.getState().addNode('trigger', { x: 0, y: 0 });

    // Answering no would cancel the import if it asked.
    await importText('invoice-approval.json', invoiceJson, false);

    expect(useWorkflowStore.getState().meta.name).toBe('Invoice approval');
    expect(useWorkflowStore.getState().otherWorkflows).toHaveLength(1);
  });

  it('asks before replacing the draft of a workflow that is already in the list', () => {
    useWorkflowStore.getState().addWorkflow({ ...invoiceApproval, name: 'Invoice sign-off' });
    const { result } = renderHook(useImportWorkflow, { wrapper: ReactFlowProvider });

    act(() => void result.current('invoice-approval.json', invoiceJson));

    expect(useConfirmStore.getState().pending?.title).toBe(
      'Replace your draft of "Invoice sign-off"?',
    );
  });

  it('keeps the draft when replacing it is cancelled', async () => {
    useWorkflowStore.getState().addWorkflow({ ...invoiceApproval, name: 'Invoice sign-off' });

    await importText('invoice-approval.json', invoiceJson, false);

    expect(useWorkflowStore.getState().meta.name).toBe('Invoice sign-off');
    expect(lastToast()).toBeUndefined();
  });
});
