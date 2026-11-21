import { useShallow } from 'zustand/react/shallow';

import { useWorkflowStore, type WorkflowStore } from '@/store/useWorkflowStore';

// Only the data is picked, not the whole node, so dragging a node doesn't re-render its form.
function selectSelection({ nodes }: WorkflowStore) {
  const selectedNodes = nodes.filter((node) => node.selected);
  const onlyNode = selectedNodes.length === 1 ? selectedNodes[0] : undefined;
  return { selectedCount: selectedNodes.length, nodeId: onlyNode?.id, data: onlyNode?.data };
}

export function useSelectedNode() {
  return useWorkflowStore(useShallow(selectSelection));
}
