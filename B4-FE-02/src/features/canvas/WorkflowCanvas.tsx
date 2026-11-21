import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  type DefaultEdgeOptions,
  type FitViewOptions,
  type NodeTypes,
} from '@xyflow/react';
import type { DragEvent } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { nodeKinds } from '@/domain/types';
import { useWorkflowStore, type WorkflowStore } from '@/store/useWorkflowStore';
import type { FlowNode } from '@/store/workflowMapping';

import { CanvasNode } from './CanvasNode';
import { nodeAppearance } from './nodeAppearance';
import { allowPaletteDrop, readPaletteDrop } from './paletteDrag';
import { useDuplicateShortcut } from './useDuplicateShortcut';
import { useNodePlacement } from './useNodePlacement';

// React Flow re-mounts every node if these objects change, so they live outside the component.
const nodeTypes: NodeTypes = Object.fromEntries(nodeKinds.map((kind) => [kind, CanvasNode]));
const defaultEdgeOptions: DefaultEdgeOptions = { markerEnd: { type: MarkerType.ArrowClosed } };
const deleteKeys = ['Delete', 'Backspace'];
// Without a cap, fitting a single new node zooms the canvas right in on it.
const fitViewOptions: FitViewOptions = { maxZoom: 1 };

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
  const { addNodeAtScreenPoint } = useNodePlacement();
  useDuplicateShortcut();

  const handleDrop = (event: DragEvent) => {
    const kind = readPaletteDrop(event);
    if (kind) {
      event.preventDefault();
      addNodeAtScreenPoint(kind, { x: event.clientX, y: event.clientY });
    }
  };

  return (
    <ReactFlow
      {...canvasState}
      nodeTypes={nodeTypes}
      defaultEdgeOptions={defaultEdgeOptions}
      deleteKeyCode={deleteKeys}
      onDragOver={allowPaletteDrop}
      onDrop={handleDrop}
      fitView
      fitViewOptions={fitViewOptions}
    >
      <Background />
      <Controls />
      <MiniMap nodeColor={minimapNodeColor} pannable zoomable />
    </ReactFlow>
  );
}
