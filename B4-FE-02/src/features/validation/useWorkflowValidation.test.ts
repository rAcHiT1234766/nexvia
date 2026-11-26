/**
 * @jest-environment jsdom
 */

import { act, renderHook } from '@testing-library/react';

import { testEdge, testNode, testWorkflow } from '@/domain/testing/testWorkflow';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { useWorkflowValidation } from './useWorkflowValidation';

const store = () => useWorkflowStore.getState();

beforeEach(() => {
  jest.useFakeTimers();
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useWorkflowValidation', () => {
  it('validates the workflow straight away on the first render', () => {
    const { result } = renderHook(useWorkflowValidation);

    expect(result.current.issues.map((issue) => issue.code)).toEqual(['EMPTY_WORKFLOW']);
  });

  it('re-validates once edits have paused for 150 ms', () => {
    const { result } = renderHook(useWorkflowValidation);

    act(() => store().addNode('delay', { x: 0, y: 0 }));
    act(() => jest.advanceTimersByTime(149));
    expect(result.current.issues.map((issue) => issue.code)).toEqual(['EMPTY_WORKFLOW']);

    act(() => jest.advanceTimersByTime(1));
    expect(result.current.issues.map((issue) => issue.code)).toEqual(['NO_TRIGGER']);
  });

  it('validates another workflow straight away when it opens', () => {
    const { result } = renderHook(useWorkflowValidation);

    act(() => store().loadWorkflow(testWorkflow([testNode('wait', 'delay')])));

    expect(result.current.issues.map((issue) => issue.code)).toEqual(['NO_TRIGGER']);
  });

  it('keeps the same result while nodes are only moved or selected', () => {
    const nodes = [testNode('start', 'trigger'), testNode('wait', 'delay')];
    store().loadWorkflow(testWorkflow(nodes, [testEdge('start', 'wait')]));
    const { result } = renderHook(useWorkflowValidation);
    act(() => jest.runAllTimers());
    const settled = result.current;

    act(() =>
      store().onNodesChange([
        { type: 'position', id: 'wait', position: { x: 80, y: 40 } },
        { type: 'select', id: 'wait', selected: true },
      ]),
    );
    act(() => jest.runAllTimers());

    expect(result.current).toBe(settled);
  });
});
