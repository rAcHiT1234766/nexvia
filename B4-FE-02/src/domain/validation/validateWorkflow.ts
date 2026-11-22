import type { Workflow } from '../types';

import { buildValidationContext, type ValidationRule } from './context';
import type { ValidationIssue } from './issues';
import { checkNodeSettings } from './rules/config';
import {
  checkDisconnectedNodes,
  checkMissingBranches,
  checkMultipleOutgoing,
  checkUnreachableNodes,
} from './rules/connectivity';
import { checkCycles } from './rules/cycles';
import { checkReferences } from './rules/references';
import { checkEmptyWorkflow, checkTriggerCount, checkTriggerInputs } from './rules/structure';

export interface ValidationResult {
  // Errors first, then warnings, each in the order the rules found them.
  issues: ValidationIssue[];
  byNodeId: ReadonlyMap<string, ValidationIssue[]>;
  byEdgeId: ReadonlyMap<string, ValidationIssue[]>;
  errorCount: number;
  warningCount: number;
}

const rules: ValidationRule[] = [
  checkEmptyWorkflow,
  checkTriggerCount,
  checkTriggerInputs,
  checkDisconnectedNodes,
  checkUnreachableNodes,
  checkMissingBranches,
  checkMultipleOutgoing,
  checkCycles,
  checkNodeSettings,
  checkReferences,
];

function indexIssues(
  issues: readonly ValidationIssue[],
  idsOf: (issue: ValidationIssue) => string[],
): Map<string, ValidationIssue[]> {
  const index = new Map<string, ValidationIssue[]>();
  for (const issue of issues) {
    for (const id of idsOf(issue)) {
      index.set(id, [...(index.get(id) ?? []), issue]);
    }
  }
  return index;
}

/** Runs every rule over the workflow and indexes the issues by the nodes and edges they affect. */
export function validateWorkflow(workflow: Pick<Workflow, 'nodes' | 'edges'>): ValidationResult {
  const context = buildValidationContext(workflow);
  const found = rules.flatMap((rule) => rule(context));
  const errors = found.filter((issue) => issue.severity === 'error');
  const warnings = found.filter((issue) => issue.severity === 'warning');
  const issues = [...errors, ...warnings];

  return {
    issues,
    byNodeId: indexIssues(issues, (issue) => issue.nodeIds),
    byEdgeId: indexIssues(issues, (issue) => issue.edgeIds),
    errorCount: errors.length,
    warningCount: warnings.length,
  };
}
