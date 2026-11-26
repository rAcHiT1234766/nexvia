import { nodeDefinitions } from '../nodes/registry';
import type { WorkflowNode } from '../types';

// British style lists ("A, B and C") to match the rest of the copy.
const listFormat = new Intl.ListFormat('en-GB', { style: 'long', type: 'conjunction' });

export function joinWithAnd(items: readonly string[]): string {
  return listFormat.format(items);
}

export function quoteName(node: WorkflowNode): string {
  const name = node.name.trim() || `Unnamed ${nodeDefinitions[node.kind].label.toLowerCase()}`;
  return `'${name}'`;
}

export function listNames(nodes: readonly WorkflowNode[]): string {
  return joinWithAnd(nodes.map(quoteName));
}
