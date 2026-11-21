import { testContext, testEdge, testNode } from '../../testing/testWorkflow';

import { checkEmptyWorkflow, checkTriggerCount, checkTriggerInputs } from './structure';

describe('checkEmptyWorkflow', () => {
  it('warns about an empty workflow and explains how to start', () => {
    expect(checkEmptyWorkflow(testContext([]))).toEqual([
      {
        code: 'EMPTY_WORKFLOW',
        severity: 'warning',
        message: 'This workflow is empty. Add a trigger from the Blocks list to start building it.',
        nodeIds: [],
        edgeIds: [],
      },
    ]);
  });

  it('warns when the trigger has no steps after it', () => {
    const [issue] = checkEmptyWorkflow(testContext([testNode('start', 'trigger')]));

    expect(issue).toMatchObject({ code: 'EMPTY_WORKFLOW', nodeIds: ['start'] });
  });

  it('passes once there is a step besides the trigger', () => {
    const context = testContext([testNode('start', 'trigger'), testNode('send', 'action')]);

    expect(checkEmptyWorkflow(context)).toEqual([]);
  });
});

describe('checkTriggerCount', () => {
  it('passes with exactly one trigger', () => {
    expect(checkTriggerCount(testContext([testNode('start', 'trigger')]))).toEqual([]);
  });

  it('reports a workflow without a trigger', () => {
    const [issue] = checkTriggerCount(testContext([testNode('send', 'action')]));

    expect(issue).toMatchObject({ code: 'NO_TRIGGER', severity: 'error' });
  });

  it('leaves an empty workflow to the empty-workflow check', () => {
    expect(checkTriggerCount(testContext([]))).toEqual([]);
  });

  it('names every trigger when there is more than one', () => {
    const context = testContext([testNode('web', 'trigger'), testNode('cron', 'trigger')]);

    expect(checkTriggerCount(context)).toEqual([
      expect.objectContaining({
        code: 'MULTIPLE_TRIGGERS',
        severity: 'error',
        message:
          "This workflow has 2 triggers: 'web' and 'cron'. A workflow starts in one place, so keep one and delete the others.",
        nodeIds: ['web', 'cron'],
      }),
    ]);
  });
});

describe('checkTriggerInputs', () => {
  it('passes when nothing leads into the trigger', () => {
    const context = testContext(
      [testNode('start', 'trigger'), testNode('send', 'action')],
      [testEdge('start', 'send')],
    );

    expect(checkTriggerInputs(context)).toEqual([]);
  });

  it('highlights connections that lead into a trigger', () => {
    const context = testContext(
      [testNode('start', 'trigger'), testNode('send', 'action')],
      [testEdge('start', 'send'), testEdge('send', 'start')],
    );

    expect(checkTriggerInputs(context)).toEqual([
      expect.objectContaining({
        code: 'TRIGGER_HAS_INPUT',
        nodeIds: ['start'],
        edgeIds: ['send->start'],
      }),
    ]);
  });
});
