import { useConnection } from '@xyflow/react';

import { useWorkflowStore } from '@/store/useWorkflowStore';

// Whether the connection being drawn could end on this node's input, by the same rules the canvas
// enforces. Each selector returns a primitive, so nodes re-render when a connection starts or
// ends, not on every pointer move.
export function useCanConnectHere(nodeId: string): boolean {
  const source = useConnection((connection) =>
    connection.inProgress && connection.fromHandle.type === 'source'
      ? connection.fromNode.id
      : null,
  );
  const sourceHandle = useConnection((connection) =>
    connection.inProgress ? connection.fromHandle.id : null,
  );
  const isValidConnection = useWorkflowStore((state) => state.isValidConnection);

  return source !== null && isValidConnection({ source, sourceHandle, target: nodeId });
}
