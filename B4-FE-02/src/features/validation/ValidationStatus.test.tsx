/**
 * @jest-environment jsdom
 */

import { render, screen } from '@testing-library/react';

import { testEdge, testNode, testWorkflow } from '@/domain/testing/testWorkflow';
import { validateWorkflow } from '@/domain/validation/validateWorkflow';

import { ValidationContext } from './validationContext';
import { ValidationStatus } from './ValidationStatus';

function renderStatus(workflow: ReturnType<typeof testWorkflow>) {
  render(
    <ValidationContext value={validateWorkflow(workflow)}>
      <ValidationStatus />
    </ValidationContext>,
  );
  return screen.getByRole('status');
}

const start = testNode('start', 'trigger');

describe('ValidationStatus', () => {
  it('shows Valid when there are no problems', () => {
    const wait = testNode('wait', 'delay');

    expect(
      renderStatus(testWorkflow([start, wait], [testEdge('start', 'wait')])),
    ).toHaveTextContent('Valid');
  });

  it('counts warnings on their own', () => {
    expect(renderStatus(testWorkflow([start]))).toHaveTextContent('1 warning');
  });

  it('counts errors and warnings together', () => {
    const check = testNode('check', 'condition');
    const workflow = testWorkflow(
      [start, check, testNode('wait', 'delay')],
      [testEdge('start', 'check')],
    );

    // Two empty rule settings and the disconnected delay; the open Yes and No paths warn.
    expect(renderStatus(workflow)).toHaveTextContent('3 errors, 1 warning');
  });
});
