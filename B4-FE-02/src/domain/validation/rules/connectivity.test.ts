import { testContext, testEdge, testNode } from '../../testing/testWorkflow';

import {
  checkDisconnectedNodes,
  checkMissingBranches,
  checkMultipleOutgoing,
  checkUnreachableNodes,
} from './connectivity';

const start = testNode('start', 'trigger');
const check = testNode('check', 'condition');
const approve = testNode('approve', 'action');
const pay = testNode('pay', 'action');

describe('checkDisconnectedNodes', () => {
  it('passes when every node has a connection', () => {
    const context = testContext([start, approve], [testEdge('start', 'approve')]);

    expect(checkDisconnectedNodes(context)).toEqual([]);
  });

  it('reports a node with no connections at all', () => {
    const context = testContext([start, approve, pay], [testEdge('start', 'approve')]);

    expect(checkDisconnectedNodes(context)).toEqual([
      {
        code: 'DISCONNECTED_NODE',
        severity: 'error',
        message: "'pay' isn't connected to anything. Connect it to the workflow or delete it.",
        nodeIds: ['pay'],
        edgeIds: [],
      },
    ]);
  });

  it('leaves a lone trigger to the empty-workflow check', () => {
    expect(checkDisconnectedNodes(testContext([start]))).toEqual([]);
  });
});

describe('checkUnreachableNodes', () => {
  it('passes when the trigger leads to every node', () => {
    const context = testContext(
      [start, approve, pay],
      [testEdge('start', 'approve'), testEdge('approve', 'pay')],
    );

    expect(checkUnreachableNodes(context)).toEqual([]);
  });

  it('reports connected nodes that no path from the trigger reaches', () => {
    const context = testContext(
      [start, approve, pay, check],
      [testEdge('start', 'check'), testEdge('approve', 'pay')],
    );

    expect(checkUnreachableNodes(context)).toEqual([
      expect.objectContaining({
        code: 'UNREACHABLE_NODE',
        message:
          "'approve' can't be reached from the trigger. Connect it to an earlier step or delete it.",
        nodeIds: ['approve'],
      }),
      expect.objectContaining({ code: 'UNREACHABLE_NODE', nodeIds: ['pay'] }),
    ]);
  });

  it('counts a step that only a failure path leads to as reachable', () => {
    const context = testContext(
      [start, approve, pay],
      [testEdge('start', 'approve'), testEdge('approve', 'pay', 'failure')],
    );

    expect(checkUnreachableNodes(context)).toEqual([]);
  });

  it('says nothing without a trigger, which is reported on its own', () => {
    const context = testContext([approve, pay], [testEdge('approve', 'pay')]);

    expect(checkUnreachableNodes(context)).toEqual([]);
  });
});

describe('checkMissingBranches', () => {
  it('passes when both branches lead somewhere', () => {
    const context = testContext(
      [start, check, approve, pay],
      [
        testEdge('start', 'check'),
        testEdge('check', 'approve', 'true'),
        testEdge('check', 'pay', 'false'),
      ],
    );

    expect(checkMissingBranches(context)).toEqual([]);
  });

  it('warns about a branch with nothing after it, by its label', () => {
    const context = testContext(
      [start, check, approve],
      [testEdge('start', 'check'), testEdge('check', 'approve', 'true')],
    );

    expect(checkMissingBranches(context)).toEqual([
      {
        code: 'MISSING_BRANCH',
        severity: 'warning',
        message:
          "'check' has nothing on its No path, so runs that go that way stop there. Connect that output to the next step.",
        nodeIds: ['check'],
        edgeIds: [],
      },
    ]);
  });

  it('names both branches when neither is connected', () => {
    const [issue] = checkMissingBranches(testContext([start, check], [testEdge('start', 'check')]));

    expect(issue?.message).toMatch(/^'check' has nothing on its Yes and No paths/);
  });

  it("never asks for an action's failure path", () => {
    const context = testContext([start, approve], [testEdge('start', 'approve')]);

    expect(checkMissingBranches(context)).toEqual([]);
  });

  it('leaves disconnected conditions to the disconnected-node check', () => {
    expect(checkMissingBranches(testContext([start, check]))).toEqual([]);
  });
});

describe('checkMultipleOutgoing', () => {
  it('passes with one connection per output', () => {
    const context = testContext(
      [check, approve, pay],
      [testEdge('check', 'approve', 'true'), testEdge('check', 'pay', 'false')],
    );

    expect(checkMultipleOutgoing(context)).toEqual([]);
  });

  it('highlights every connection leaving the same output', () => {
    const context = testContext(
      [start, approve, pay],
      [testEdge('start', 'approve'), testEdge('start', 'pay')],
    );

    expect(checkMultipleOutgoing(context)).toEqual([
      {
        code: 'MULTIPLE_OUTGOING',
        severity: 'error',
        message:
          "'start' has 2 connections leaving it. Steps run one after another, so keep one connection and delete the others.",
        nodeIds: ['start'],
        edgeIds: ['start->approve', 'start->pay'],
      },
    ]);
  });

  it('names the branch when a condition output has several connections', () => {
    const context = testContext(
      [check, approve, pay],
      [testEdge('check', 'approve', 'true'), testEdge('check', 'pay', 'true')],
    );

    expect(checkMultipleOutgoing(context)[0]?.message).toContain('leaving its Yes output');
  });
});
