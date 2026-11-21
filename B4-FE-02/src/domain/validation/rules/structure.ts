import type { ValidationRule } from '../context';
import { createIssue } from '../issues';
import { listNames, quoteName } from '../naming';

export const checkEmptyWorkflow: ValidationRule = ({ nodes, triggers }) => {
  if (nodes.length === 0) {
    return [
      createIssue(
        'EMPTY_WORKFLOW',
        'This workflow is empty. Add a trigger from the Blocks list to start building it.',
      ),
    ];
  }
  if (nodes.length === triggers.length) {
    return [
      createIssue(
        'EMPTY_WORKFLOW',
        'There are no steps after the trigger yet. Add the steps the workflow should run.',
        triggers.map((trigger) => trigger.id),
      ),
    ];
  }
  return [];
};

export const checkTriggerCount: ValidationRule = ({ nodes, triggers }) => {
  // An empty workflow is reported as empty rather than as missing a trigger.
  if (triggers.length === 0 && nodes.length > 0) {
    return [
      createIssue(
        'NO_TRIGGER',
        'This workflow has no trigger, so nothing starts it. Add a trigger from the Blocks list and connect it to the first step.',
      ),
    ];
  }
  if (triggers.length > 1) {
    return [
      createIssue(
        'MULTIPLE_TRIGGERS',
        `This workflow has ${triggers.length} triggers: ${listNames(triggers)}. A workflow starts in one place, so keep one and delete the others.`,
        triggers.map((trigger) => trigger.id),
      ),
    ];
  }
  return [];
};

// The editor never draws these, but an imported workflow could contain them.
export const checkTriggerInputs: ValidationRule = ({ triggers, graph }) =>
  triggers.flatMap((trigger) => {
    const incoming = graph.incoming.get(trigger.id) ?? [];
    if (incoming.length === 0) {
      return [];
    }
    return [
      createIssue(
        'TRIGGER_HAS_INPUT',
        `${quoteName(trigger)} is a trigger, so no step can lead into it. Remove the connections that point to it.`,
        [trigger.id],
        incoming.map((edge) => edge.id),
      ),
    ];
  });
