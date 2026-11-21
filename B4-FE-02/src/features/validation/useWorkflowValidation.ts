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

const validateCurrentWorkflow = () => validateWorkflow(toWorkflow(useWorkflowStore.getState()));

export function useWorkflowValidation(): ValidationResult {
  const logicalParts = useWorkflowStore(useShallow(selectLogicalParts));
  const [result, setResult] = useState(validateCurrentWorkflow);

  useEffect(() => {
    const timer = setTimeout(() => setResult(validateCurrentWorkflow()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [logicalParts]);

  return result;
}
