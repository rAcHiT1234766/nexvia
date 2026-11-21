import { findAncestors } from '../../graph';
import { collectNodeReferences } from '../../nodes/registry';
import { readPath } from '../../paths';
import type { WorkflowNode } from '../../types';
import type { ValidationContext, ValidationRule } from '../context';
import { createIssue, type ValidationIssue } from '../issues';
import { quoteName } from '../naming';

function checkTriggerField(
  path: string,
  node: WorkflowNode,
  triggerPayload: unknown,
): ValidationIssue[] {
  // Wrapping the payload lets a bare {{trigger}} stand for the whole payload.
  if (readPath({ trigger: triggerPayload }, path) !== undefined) {
    return [];
  }
  return [
    createIssue(
      'UNKNOWN_TRIGGER_FIELD',
      `${quoteName(node)} uses {{${path}}}, which isn't in the trigger's sample payload. Check the spelling, or add the field to the sample payload.`,
      [node.id],
    ),
  ];
}

function checkStepReference(
  path: string,
  node: WorkflowNode,
  { graph }: ValidationContext,
  ancestors: ReadonlySet<string>,
): ValidationIssue[] {
  const [root, stepId = ''] = path.split('.');
  if (root !== 'steps') {
    return [
      createIssue(
        'UNKNOWN_REFERENCE',
        `${quoteName(node)} uses {{${path}}}, which isn't a variable. Pick one from the variable list instead.`,
        [node.id],
      ),
    ];
  }
  const step = graph.nodeById.get(stepId);
  if (!step) {
    return [
      createIssue(
        'UNKNOWN_REFERENCE',
        `${quoteName(node)} uses {{${path}}}, but that step no longer exists. Pick another variable or remove this one.`,
        [node.id],
      ),
    ];
  }
  if (!ancestors.has(stepId)) {
    return [
      createIssue(
        'REFERENCE_NOT_UPSTREAM',
        `${quoteName(node)} uses data from ${quoteName(step)}, which doesn't run before it. Pick a variable from an earlier step instead.`,
        [node.id],
      ),
    ];
  }
  return [];
}

export const checkReferences: ValidationRule = (context) =>
  context.nodes.flatMap((node) => {
    const paths = [...new Set(collectNodeReferences(node))];
    if (paths.length === 0) {
      return [];
    }
    const ancestors = findAncestors(context.graph, node.id);
    return paths.flatMap((path) =>
      path.split('.')[0] === 'trigger'
        ? checkTriggerField(path, node, context.triggerPayload)
        : checkStepReference(path, node, context, ancestors),
    );
  });
