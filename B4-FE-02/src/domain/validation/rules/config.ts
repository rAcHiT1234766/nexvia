import { validateNodeConfig } from '../../nodes/registry';
import type { ValidationRule } from '../context';
import { createIssue } from '../issues';
import { quoteName } from '../naming';

// One issue per setting, so the Problems panel says exactly what to fix.
export const checkNodeSettings: ValidationRule = ({ nodes }) =>
  nodes.flatMap((node) =>
    validateNodeConfig(node).map(({ message }) =>
      createIssue('INVALID_CONFIG', `${quoteName(node)}: ${message}`, [node.id]),
    ),
  );
