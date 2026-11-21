export type Severity = 'error' | 'warning';

// Each kind of problem always has the same severity, so rules only pick the code.
const severityByCode = {
  EMPTY_WORKFLOW: 'warning',
  NO_TRIGGER: 'error',
  MULTIPLE_TRIGGERS: 'error',
  TRIGGER_HAS_INPUT: 'error',
  DISCONNECTED_NODE: 'error',
  UNREACHABLE_NODE: 'error',
  MISSING_BRANCH: 'warning',
  MULTIPLE_OUTGOING: 'error',
  CYCLE_DETECTED: 'error',
  INVALID_CONFIG: 'error',
  UNKNOWN_REFERENCE: 'error',
  REFERENCE_NOT_UPSTREAM: 'error',
  UNKNOWN_TRIGGER_FIELD: 'warning',
} as const satisfies Record<string, Severity>;

export type IssueCode = keyof typeof severityByCode;

export interface ValidationIssue {
  code: IssueCode;
  severity: Severity;
  // Plain language: names the steps involved and says how to fix the problem.
  message: string;
  nodeIds: string[];
  edgeIds: string[];
}

export function createIssue(
  code: IssueCode,
  message: string,
  nodeIds: string[] = [],
  edgeIds: string[] = [],
): ValidationIssue {
  return { code, severity: severityByCode[code], message, nodeIds, edgeIds };
}
