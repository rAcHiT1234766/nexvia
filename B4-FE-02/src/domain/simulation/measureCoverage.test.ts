import { shippingWorkflow } from '../testing/shippingWorkflow';
import { testEdge, testNode, testWorkflow } from '../testing/testWorkflow';
import type { Workflow } from '../types';

import { measureCoverage } from './measureCoverage';
import { simulateWorkflow } from './simulateWorkflow';

const runWith = (workflow: Workflow, total: number) => simulateWorkflow(workflow, { total }, 0);

describe('measureCoverage', () => {
  it("counts a condition's branches and both ways on from an action with a failure path", () => {
    expect(measureCoverage(shippingWorkflow(), []).pathCount).toBe(4);
  });

  it('reports the paths no run took and the steps no run reached', () => {
    const workflow = shippingWorkflow();

    expect(measureCoverage(workflow, [runWith(workflow, 500)])).toEqual({
      pathCount: 4,
      stepCount: 6,
      untestedEdgeIds: ['check->archive', 'ship->alert'],
      untestedNodeIds: ['alert', 'archive'],
    });
  });

  it('adds up what several runs tested', () => {
    const workflow = shippingWorkflow();

    expect(measureCoverage(workflow, [runWith(workflow, 500), runWith(workflow, 20)])).toEqual({
      pathCount: 4,
      stepCount: 6,
      untestedEdgeIds: ['ship->alert'],
      untestedNodeIds: ['alert'],
    });
  });

  it('counts a failure path as tested once a run takes it', () => {
    const workflow = shippingWorkflow({ shipStatus: 503 });

    expect(measureCoverage(workflow, [runWith(workflow, 500)]).untestedEdgeIds).toEqual([
      'check->archive',
      'ship->done',
    ]);
  });

  it("doesn't count an action's only way on as a path", () => {
    const chain = testWorkflow(
      [testNode('start', 'trigger'), testNode('send', 'action'), testNode('wait', 'delay')],
      [testEdge('start', 'send'), testEdge('send', 'wait')],
    );

    expect(measureCoverage(chain, [])).toEqual({
      pathCount: 0,
      stepCount: 3,
      untestedEdgeIds: [],
      untestedNodeIds: ['start', 'send', 'wait'],
    });
  });
});
