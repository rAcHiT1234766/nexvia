import type { ConditionRule } from '../nodes/condition';
import { testEdge, testNode, testWorkflow } from '../testing/testWorkflow';
import type { Workflow } from '../types';

import { describeDiff } from './describeDiff';
import { diffWorkflows } from './diffWorkflows';

function describeChanges(before: Workflow, after: Workflow) {
  return describeDiff(diffWorkflows(before, after), before, after);
}

const start = testNode('Start', 'trigger');
const totalRule: ConditionRule = {
  id: 'r1',
  field: 'trigger.total',
  operator: 'greater_than',
  value: '10000',
};
const check = testNode('Check total', 'condition', { rules: [totalRule] });

describe('describeDiff', () => {
  it('describes each kind of change in plain language', () => {
    const before = testWorkflow(
      [start, check, testNode('Old step', 'delay')],
      [testEdge('Start', 'Old step')],
    );
    const after = testWorkflow(
      [
        { ...start, position: { x: 50, y: 0 } },
        testNode('Check total', 'condition', { match: 'any', rules: [totalRule] }),
        testNode('Email', 'action'),
      ],
      [testEdge('Start', 'Check total'), testEdge('Check total', 'Email', 'true')],
    );

    expect(describeChanges(before, after)).toEqual([
      { kind: 'removed', text: "Removed delay 'Old step'", nodeIds: [] },
      { kind: 'added', text: "Added action 'Email'", nodeIds: ['Email'] },
      {
        kind: 'changed',
        text: `Changed 'Check total': match "all" → "any"`,
        nodeIds: ['Check total'],
      },
      { kind: 'removed', text: "Disconnected 'Start' from 'Old step'", nodeIds: [] },
      {
        kind: 'added',
        text: "Connected 'Start' to 'Check total'",
        nodeIds: ['Start', 'Check total'],
      },
      {
        kind: 'added',
        text: "Connected 'Check total' (Yes) to 'Email'",
        nodeIds: ['Check total', 'Email'],
      },
      { kind: 'moved', text: "Moved 'Start'", nodeIds: ['Start'] },
    ]);
  });

  it('describes added and removed settings, empty text and long values', () => {
    const before = testWorkflow([check], []);
    const edited = testNode('Check total', 'condition', {
      rules: [
        { ...totalRule, value: '' },
        { id: 'r2', field: 'trigger.tier', operator: 'equals', value: 'gold' },
      ],
    });
    const after = testWorkflow([{ ...edited, description: 'x'.repeat(100) }]);

    expect(describeChanges(before, after).map((line) => line.text)).toEqual([
      `Changed 'Check total': description empty → "${'x'.repeat(58)}…`,
      `Changed 'Check total': rules[0].value "10000" → empty`,
      `Changed 'Check total': added rules[1]`,
    ]);
    expect(describeChanges(after, before).map((line) => line.text)).toContain(
      `Changed 'Check total': removed rules[1]`,
    );
  });

  it('describes changes to the workflow itself', () => {
    const before = testWorkflow([start]);

    expect(describeChanges(before, { ...before, name: 'Renamed' })).toEqual([
      {
        kind: 'changed',
        text: 'Changed the workflow: name "Test workflow" → "Renamed"',
        nodeIds: [],
      },
    ]);
  });
});
