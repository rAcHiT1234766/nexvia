/**
 * @jest-environment jsdom
 */

import { act, fireEvent, render, screen } from '@testing-library/react';
import { ReactFlow, ReactFlowProvider } from '@xyflow/react';
import { useShallow } from 'zustand/react/shallow';

import { testEdge, testNode, testWorkflow } from '@/domain/testing/testWorkflow';
import { useWorkflowStore, type WorkflowStore } from '@/store/useWorkflowStore';

import { NodeActions } from './NodeActions';

const selectCanvas = (state: WorkflowStore) => ({
  nodes: state.nodes,
  edges: state.edges,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
});

// React Flow deletes through the canvas it has mounted, as it does for the Delete key.
function CanvasFromStore() {
  return <ReactFlow {...useWorkflowStore(useShallow(selectCanvas))} />;
}

function renderActions(nodeId: string) {
  render(
    <ReactFlowProvider>
      <CanvasFromStore />
      <aside tabIndex={-1} aria-label="Inspector">
        <NodeActions nodeId={nodeId} />
      </aside>
    </ReactFlowProvider>,
  );
}

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  useWorkflowStore
    .getState()
    .loadWorkflow(
      testWorkflow(
        [testNode('start', 'trigger'), testNode('wait', 'delay')],
        [testEdge('start', 'wait')],
      ),
    );
  useWorkflowStore.getState().selectNodes(['wait']);
});

const nodeNames = () => useWorkflowStore.getState().nodes.map((node) => node.data.name);

describe('NodeActions', () => {
  it('duplicates the step', () => {
    renderActions('wait');

    fireEvent.click(screen.getByRole('button', { name: 'Duplicate step' }));

    expect(nodeNames()).toEqual(['start', 'wait', 'wait 2']);
  });

  it('deletes the step with its connections, and moves focus to the inspector', async () => {
    renderActions('wait');

    const deleteButton = screen.getByRole('button', { name: 'Delete step' });
    deleteButton.focus();
    await act(async () => {
      fireEvent.click(deleteButton);
      await Promise.resolve();
    });

    expect(nodeNames()).toEqual(['start']);
    expect(useWorkflowStore.getState().edges).toEqual([]);
    expect(screen.getByRole('complementary', { name: 'Inspector' })).toHaveFocus();
  });
});
