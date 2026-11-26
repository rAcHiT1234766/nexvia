import { readPath } from '../paths';
import { fillTemplates } from '../templates';

import type { RunContext } from './types';

// Text goes in as it is and other values as JSON. A missing value leaves the gap empty, which
// the step's logs point out.
function asText(value: unknown): string {
  if (value === undefined) {
    return '';
  }
  return typeof value === 'string' ? value : JSON.stringify(value);
}

/** Fills each {{path}} in the text with the value at that path in the run. */
export function fillFromContext(text: string, context: RunContext): string {
  return fillTemplates(text, (path) => asText(readPath(context, path)));
}
