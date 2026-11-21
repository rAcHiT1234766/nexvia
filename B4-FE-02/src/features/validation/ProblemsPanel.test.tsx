/**
 * @jest-environment jsdom
 */

import { ReactFlowProvider } from '@xyflow/react';
import { fireEvent, render, screen } from '@testing-library/react';

import { testEdge, testNode, testWorkflow } from '@/domain/testing/testWorkflow';
import { validateWorkflow } from '@/domain/validation/validateWorkflow';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { ProblemsPanel } from './ProblemsPanel';
import { ValidationContext } from './validationContext';

function renderPanel(workflow: ReturnType<typeof testWorkflow>) {
  useWorkflowStore.getState().loadWorkflow(workflow);
  render(
    <ReactFlowProvider>
      <ValidationContext value={validateWorkflow(workflow)}>
        <ProblemsPanel />
      </ValidationContext>
    </ReactFlowProvider>,
  );
}

const selectedIds = () =>
  useWorkflowStore
    .getState()
    .nodes.filter((node) => node.selected)
    .map((node) => node.id);

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
});

describe('ProblemsPanel', () => {
  it('says so when there are no problems', () => {
    renderPanel(
      testWorkflow(
        [testNode('start', 'trigger'), testNode('wait', 'delay')],
        [testEdge('start', 'wait')],
      ),
    );

    expect(screen.getByRole('heading', { name: 'Problems (0)' })).toBeInTheDocument();
    expect(screen.getByText('No problems found.')).toBeInTheDocument();
  });

  it('selects every step in a loop when its problem is clicked', () => {
    const steps = ['A', 'B', 'C'].map((id) => testNode(id, 'delay'));
    renderPanel(
      testWorkflow(
        [testNode('start', 'trigger'), ...steps],
        [testEdge('start', 'A'), testEdge('A', 'B'), testEdge('B', 'C'), testEdge('C', 'A')],
      ),
    );

    fireEvent.click(screen.getByRole('button', { name: /^Error: 'A', 'B' and 'C' form a loop/ }));

    expect(selectedIds()).toEqual(['A', 'B', 'C']);
  });

  it('lists problems about the whole workflow without a step to go to', () => {
    renderPanel(testWorkflow([testNode('wait', 'delay'), testNode('send', 'delay')]));

    expect(screen.getByRole('heading', { name: 'Problems (3)' })).toBeInTheDocument();
    expect(screen.getByText(/This workflow has no trigger/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /no trigger/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /isn't connected/ })).toHaveLength(2);
  });
});
