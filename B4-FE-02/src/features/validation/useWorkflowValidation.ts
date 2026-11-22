import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { validateWorkflow, type ValidationResult } from '@/domain/validation/validateWorkflow';
import { useWorkflowStore, type WorkflowStore } from '@/store/useWorkflowStore';
import { toWorkflow } from '@/store/workflowMapping';

// Long enough to wait out a burst of typing, short enough to still feel live.
const DEBOUNCE_MS = 150;

// Everything validation depends on. Positions and selection are left out, so dragging or
// clicking nodes doesn't re-validate. Node data is only replaced when a node is edited.
const selectLogicalParts = ({ nodes, edges }: WorkflowStore): unknown[] => [
  ...nodes.flatMap((node) => [node.id, node.data]),
  ...edges.flatMap((edge) => [edge.id, edge.source, edge.target, edge.sourceHandle]),
];

// The result keeps the id of the workflow it belongs to.
const validateOpenWorkflow = () => {
  const state = useWorkflowStore.getState();
  return { workflowId: state.meta.id, result: validateWorkflow(toWorkflow(state)) };
};

export function useWorkflowValidation(): ValidationResult {
  const workflowId = useWorkflowStore((state) => state.meta.id);
  const logicalParts = useWorkflowStore(useShallow(selectLogicalParts));
  const [validated, setValidated] = useState(validateOpenWorkflow);

  // Opening another workflow isn't an edit to wait out, or the problems of the one before it
  // would show for a moment.
  if (validated.workflowId !== workflowId) {
    setValidated(validateOpenWorkflow());
  }

  useEffect(() => {
    const timer = setTimeout(() => setValidated(validateOpenWorkflow()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [logicalParts]);

  return validated.result;
}
