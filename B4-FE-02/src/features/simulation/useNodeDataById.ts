import { useMemo } from 'react';

import { useWorkflowStore } from '@/store/useWorkflowStore';
import type { FlowNodeData } from '@/store/workflowMapping';

// Steps only hold node ids, so names and kinds are looked up here.
export function useNodeDataById(): ReadonlyMap<string, FlowNodeData> {
  const nodes = useWorkflowStore((state) => state.nodes);
  return useMemo(() => new Map(nodes.map((node) => [node.id, node.data])), [nodes]);
}
