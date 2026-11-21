import { z } from 'zod';

import { nodeDefinitions } from '../nodes/registry';
import type { NodeKind } from '../types';

// Where a run goes after a node: one target for a single output, or a target per branch, such
// as { "true": "n_approve", "false": null }. null means the workflow ends there.
export type SpecNext = string | null | { [handle: string]: string | null };

const targetSchema = z.string().min(1).nullable();

export function nextSchemaFor(kind: NodeKind) {
  const { outputHandles } = nodeDefinitions[kind];
  return outputHandles.length > 1
    ? z.object(Object.fromEntries(outputHandles.map((handle) => [handle, targetSchema])))
    : targetSchema;
}

export function buildNext(kind: NodeKind, targetOf: (handle: string) => string | null): SpecNext {
  const targets = nodeDefinitions[kind].outputHandles.map(
    (handle) => [handle, targetOf(handle)] as const,
  );
  return targets.length > 1 ? Object.fromEntries(targets) : (targets[0]?.[1] ?? null);
}

/** The target of each output in output order, such as [['true', 'n_ok'], ['false', null]]. */
export function listNextTargets(kind: NodeKind, next: SpecNext): [string, string | null][] {
  return nodeDefinitions[kind].outputHandles.map((handle) => [
    handle,
    typeof next === 'object' && next !== null ? (next[handle] ?? null) : next,
  ]);
}
