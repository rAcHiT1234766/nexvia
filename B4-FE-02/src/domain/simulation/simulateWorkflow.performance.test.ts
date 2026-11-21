import { fastestDuration } from '../testing/fastestDuration';
import { generateLargeWorkflow, largeWorkflowEvent } from '../testing/largeWorkflow';

import { simulateWorkflow } from './simulateWorkflow';

describe('simulateWorkflow performance', () => {
  it('runs a 100-step workflow in under 20 ms', () => {
    const workflow = generateLargeWorkflow(100);
    const run = () => simulateWorkflow(workflow, largeWorkflowEvent, 0);

    const result = run();

    expect(result.status).toBe('completed');
    expect(result.steps).toHaveLength(100);
    expect(fastestDuration(run, 10)).toBeLessThan(20);
  });
});
