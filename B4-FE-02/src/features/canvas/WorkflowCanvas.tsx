import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  type DefaultEdgeOptions,
  type NodeTypes,
} from '@xyflow/react';
import { useShallow } from 'zustand/react/shallow';

import { nodeKinds } from '@/domain/types';
import { useWorkflowStore, type WorkflowStore } from '@/store/useWorkflowStore';
import type { FlowNode } from '@/store/workflowMapping';

import { CanvasNode } from './CanvasNode';
import { nodeAppearance } from './nodeAppearance';

// React Flow re-mounts every node if these objects change, so they live outside the component.
const nodeTypes: NodeTypes = Object.fromEntries(nodeKinds.map((kind) => [kind, CanvasNode]));
const defaultEdgeOptions: DefaultEdgeOptions = { markerEnd: { type: MarkerType.ArrowClosed } };
const deleteKeys = ['Delete', 'Backspace'];

const selectCanvasState = (state: WorkflowStore) => ({
  nodes: state.nodes,
  edges: state.edges,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
  isValidConnection: state.isValidConnection,
});

const minimapNodeColor = (node: FlowNode) => nodeAppearance[node.data.kind].minimapColor;

export function WorkflowCanvas() {
  const canvasState = useWorkflowStore(useShallow(selectCanvasState));

  return (
    <ReactFlow
      {...canvasState}
      nodeTypes={nodeTypes}
      defaultEdgeOptions={defaultEdgeOptions}
      deleteKeyCode={deleteKeys}
      fitView
    >
      <Background />
      <Controls />
      <MiniMap nodeColor={minimapNodeColor} pannable zoomable />
    </ReactFlow>
  );
}
