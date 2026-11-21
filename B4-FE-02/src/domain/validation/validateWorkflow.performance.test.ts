import { fastestDuration } from '../testing/fastestDuration';
import { generateLargeWorkflow } from '../testing/largeWorkflow';

import { validateWorkflow } from './validateWorkflow';

describe('validateWorkflow performance', () => {
  it('checks a 500-step workflow in under 50 ms (AC-3d)', () => {
    const workflow = generateLargeWorkflow(500);
    const result = validateWorkflow(workflow);

    expect(result.errorCount).toBe(0);
    expect(fastestDuration(() => validateWorkflow(workflow), 10)).toBeLessThan(50);
  });
});
