import { nodeDefinitions } from '../nodes/registry';
import type { Workflow, WorkflowEdge, WorkflowNode } from '../types';
import { listNames, quoteName } from '../validation/naming';

import type { FieldChange } from './diffValues';
import type { WorkflowDiff } from './diffWorkflows';

export type DiffLineKind = 'added' | 'removed' | 'changed' | 'moved';

export interface DiffLine {
  kind: DiffLineKind;
  text: string;
  nodeIds: string[];
}

const MAX_VALUE_LENGTH = 60;

function formatValue(value: unknown): string {
  const text = value === '' ? 'empty' : JSON.stringify(value);
  return text.length > MAX_VALUE_LENGTH ? `${text.slice(0, MAX_VALUE_LENGTH - 1)}…` : text;
}

function describeChange({ path, before, after }: FieldChange): string {
  if (before === undefined) {
    return `added ${path}`;
  }
  return after === undefined
    ? `removed ${path}`
    : `${path} ${formatValue(before)} → ${formatValue(after)}`;
}

const kindLabel = (node: WorkflowNode) => nodeDefinitions[node.kind].label.toLowerCase();

// "'Check amount' (Yes) to 'Approve'": only named outputs, like Yes or On failure, are shown.
function describeConnection(edge: WorkflowEdge, workflow: Workflow, joinWord: string): string {
  const nameOf = (id: string) => {
    const node = workflow.nodes.find((candidate) => candidate.id === id);
    return node ? quoteName(node) : `'${id}'`;
  };
  const source = workflow.nodes.find((node) => node.id === edge.source);
  const branch = source && nodeDefinitions[source.kind].outputLabels?.[edge.sourceHandle];
  const from = `${nameOf(edge.source)}${branch ? ` (${branch})` : ''}`;
  return `${from} ${joinWord} ${nameOf(edge.target)}`;
}

/** The changes in plain language, one line per change, such as "Added action 'Send email'". */
export function describeDiff(diff: WorkflowDiff, before: Workflow, after: Workflow): DiffLine[] {
  const line = (kind: DiffLineKind, text: string, nodeIds: string[] = []) => ({
    kind,
    text,
    nodeIds,
  });
  return [
    ...diff.workflowChanges.map((change) =>
      line('changed', `Changed the workflow: ${describeChange(change)}`),
    ),
    ...diff.removedNodes.map((node) =>
      line('removed', `Removed ${kindLabel(node)} ${quoteName(node)}`),
    ),
    ...diff.addedNodes.map((node) =>
      line('added', `Added ${kindLabel(node)} ${quoteName(node)}`, [node.id]),
    ),
    ...diff.changedNodes.flatMap(({ node, changes }) =>
      changes.map((change) =>
        line('changed', `Changed ${quoteName(node)}: ${describeChange(change)}`, [node.id]),
      ),
    ),
    ...diff.removedEdges.map((edge) =>
      line('removed', `Disconnected ${describeConnection(edge, before, 'from')}`),
    ),
    ...diff.addedEdges.map((edge) =>
      line('added', `Connected ${describeConnection(edge, after, 'to')}`, [
        edge.source,
        edge.target,
      ]),
    ),
    ...(diff.movedNodes.length > 0
      ? [
          line(
            'moved',
            `Moved ${listNames(diff.movedNodes)}`,
            diff.movedNodes.map((node) => node.id),
          ),
        ]
      : []),
  ];
}
