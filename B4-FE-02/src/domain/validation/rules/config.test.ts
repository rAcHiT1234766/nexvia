import { testContext, testNode } from '../../testing/testWorkflow';

import { checkNodeSettings } from './config';

describe('checkNodeSettings', () => {
  it('passes when every step is fully set up', () => {
    const context = testContext([testNode('start', 'trigger'), testNode('wait', 'delay')]);

    expect(checkNodeSettings(context)).toEqual([]);
  });

  it('lists each setting that needs attention, prefixed with the step name', () => {
    const send = testNode('send', 'action', {
      actionType: 'send_email',
      email: { to: '', subject: '', body: '' },
    });

    expect(checkNodeSettings(testContext([send]))).toEqual([
      {
        code: 'INVALID_CONFIG',
        severity: 'error',
        message: "'send': Enter who the email goes to.",
        nodeIds: ['send'],
        edgeIds: [],
      },
      expect.objectContaining({ message: "'send': Enter a subject." }),
    ]);
  });
});
