/**
 * @jest-environment jsdom
 */

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';

import { CanvasComparisonProvider } from '@/features/history/CanvasComparisonProvider';
import { SimulationPanel } from '@/features/simulation/SimulationPanel';
import { ValidationProvider } from '@/features/validation/ValidationProvider';
import { orderFulfilment } from '@/samples/orderFulfilment';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { TestSuiteProvider } from './TestSuiteProvider';

const store = () => useWorkflowStore.getState();

function Providers({ children }: { children: ReactNode }) {
  return (
    <ValidationProvider>
      <CanvasComparisonProvider>
        <TestSuiteProvider>{children}</TestSuiteProvider>
      </CanvasComparisonProvider>
    </ValidationProvider>
  );
}

function saveSamplePayloadAs(name: string) {
  fireEvent.click(screen.getByRole('button', { name: 'Save current event' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Save test case' }));
  fireEvent.change(dialog.getByLabelText('Name'), { target: { value: name } });
  fireEvent.click(dialog.getByRole('button', { name: 'Save test case' }));
}

// Validation waits for edits to settle, then the tests run once it has rendered.
async function waitForTests() {
  await act(() => jest.runOnlyPendingTimersAsync());
  await act(() => jest.runOnlyPendingTimersAsync());
}

function makeShipmentFail() {
  const shipment = store().nodes.find((node) => node.id === 'n_create_shipment');
  if (shipment?.data.kind !== 'action') {
    throw new Error('The sample has no shipment step.');
  }
  const { config } = shipment.data;
  store().updateNodeData(shipment.id, {
    ...shipment.data,
    config: { ...config, mockResponse: { ...config.mockResponse, status: 503 } },
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  store().loadWorkflow(orderFulfilment);
  render(<SimulationPanel />, { wrapper: Providers });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('the test suite', () => {
  it('keeps where a run ends as the expected result, and fails once an edit changes it', async () => {
    saveSamplePayloadAs('Order in stock');
    await waitForTests();
    expect(
      screen.getByText('No expected result yet: the run completed at Send confirmation.'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Expect this result for Order in stock' }));
    await waitForTests();
    expect(screen.getByText('Passed: the run completed at Send confirmation.')).toBeInTheDocument();
    expect(screen.getByText('1 passed')).toBeInTheDocument();

    act(makeShipmentFail);
    await waitForTests();
    expect(
      screen.getByText(
        'Failed: the run completed at Alert shipping team, but it should have completed at Send confirmation.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('1 failed')).toBeInTheDocument();
  });

  it('says which paths and steps the test cases reach', async () => {
    saveSamplePayloadAs('Order in stock');
    await waitForTests();

    expect(
      screen.getByText('Tests cover 2 of 4 paths and reach 5 of 9 steps.'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Show untested paths' }));
    expect(screen.getByRole('button', { name: 'Hide untested paths' })).toBeInTheDocument();
  });

  it("doesn't run the test cases while the workflow has errors", async () => {
    saveSamplePayloadAs('Order in stock');
    await waitForTests();

    act(() => store().setNextStep('n_order_placed', 'out', null));
    await waitForTests();

    expect(screen.getByText('Fix the errors to run the test cases.')).toBeInTheDocument();
    expect(screen.queryByText(/the run completed/)).not.toBeInTheDocument();
  });
});
