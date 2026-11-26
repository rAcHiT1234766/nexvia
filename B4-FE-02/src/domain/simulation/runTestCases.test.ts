import { shippingWorkflow } from '../testing/shippingWorkflow';

import { runTestCases } from './runTestCases';
import type { TestCase } from './testCase';

const largeOrder: TestCase = {
  id: 't1',
  name: 'Large order',
  event: '{ "total": 500 }',
  expected: { nodeId: 'done', status: 'completed' },
};

const verdictsFor = (testCases: TestCase[], workflow = shippingWorkflow()) =>
  runTestCases(workflow, testCases, 0).map((result) => result.verdict);

describe('runTestCases', () => {
  it('passes a test case whose run ends where and how it expects', () => {
    expect(verdictsFor([largeOrder])).toEqual(['passed']);
  });

  it('fails it when the run ends at another step, and says where it should have ended', () => {
    expect(runTestCases(shippingWorkflow({ limit: '1000' }), [largeOrder], 0)).toEqual([
      expect.objectContaining({
        verdict: 'failed',
        actual: { nodeId: 'archive', status: 'completed' },
        expected: { nodeId: 'done', status: 'completed' },
      }),
    ]);
  });

  it('fails it when the run ends at the expected step but not in the expected way', () => {
    const endsAtShipping: TestCase = {
      ...largeOrder,
      expected: { nodeId: 'ship', status: 'failed' },
    };
    const workflow = shippingWorkflow({ shipStatus: 503 });

    // With a failure path the run goes on to alert, so it no longer fails at ship.
    expect(verdictsFor([endsAtShipping], workflow)).toEqual(['failed']);
  });

  it("reports where the run ended for a test case that doesn't expect anything yet", () => {
    const smallOrder: TestCase = { id: 't2', name: 'Small order', event: '{ "total": 20 }' };

    expect(runTestCases(shippingWorkflow(), [smallOrder], 0)).toEqual([
      expect.objectContaining({
        verdict: 'unchecked',
        actual: { nodeId: 'archive', status: 'completed' },
      }),
    ]);
  });

  it('runs a blank event as no data, like the Simulation tab does', () => {
    const blank: TestCase = { id: 't3', name: 'Blank', event: ' ' };

    expect(runTestCases(shippingWorkflow(), [blank], 0)[0]).toMatchObject({
      actual: { nodeId: 'archive' },
    });
  });

  it("marks a test case whose saved event isn't valid JSON instead of running it", () => {
    const broken: TestCase = { id: 't4', name: 'Broken', event: '{ "total": ' };

    expect(verdictsFor([broken, largeOrder])).toEqual(['unreadable', 'passed']);
  });
});
