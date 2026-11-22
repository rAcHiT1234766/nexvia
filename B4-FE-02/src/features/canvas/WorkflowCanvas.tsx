import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  type DefaultEdgeOptions,
  type NodeTypes,
} from '@xyflow/react';
import type { DragEvent } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { nodeKinds } from '@/domain/types';
import { useOpenSharedLink } from '@/features/export/useOpenSharedLink';
import { ComparisonBanner } from '@/features/history/ComparisonBanner';
import { RemovedNodeOutlines } from '@/features/history/RemovedNodeOutlines';
import { useSimulationEdges } from '@/features/simulation/useSimulationEdges';
import { UntestedBanner } from '@/features/testSuite/UntestedBanner';
import { useUntestedEdges } from '@/features/testSuite/useUntestedEdges';
import { selectIsSimulating } from '@/store/simulationSlice';
import { useWorkflowStore, type WorkflowStore } from '@/store/useWorkflowStore';
import type { FlowNode } from '@/store/workflowMapping';

import { CanvasNode } from './CanvasNode';
import { CanvasOnboarding } from './CanvasOnboarding';
import { nodeAppearance } from './nodeAppearance';
import { allowPaletteDrop, readPaletteDrop } from './paletteDrag';
import { TidyUpButton } from './TidyUpButton';
import { useDuplicateShortcut } from './useDuplicateShortcut';
import { fitViewOptions, useFitWorkflow } from './useFitWorkflow';
import { useHighlightedEdges } from './useHighlightedEdges';
import { useNodePlacement } from './useNodePlacement';

// React Flow re-mounts every node if these objects change, so they live outside the component.
const nodeTypes: NodeTypes = Object.fromEntries(nodeKinds.map((kind) => [kind, CanvasNode]));
const defaultEdgeOptions: DefaultEdgeOptions = { markerEnd: { type: MarkerType.ArrowClosed } };
const deleteKeys = ['Delete', 'Backspace'];
// React Flow's default of 0.5 is too close to fit a mid-sized workflow between the side panels.
const MIN_ZOOM = 0.2;

const selectCanvasState = (state: WorkflowStore) => ({
  nodes: state.nodes,
  edges: state.edges,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
  isValidConnection: state.isValidConnection,
});

const minimapNodeColor = (node: FlowNode) => nodeAppearance[node.data.kind].minimapColor;
const minimapSize = { width: 176, height: 112 };

function CanvasOverlays({ hasNodes }: { hasNodes: boolean }) {
  return (
    <>
      <Background />
      <Controls fitViewOptions={fitViewOptions}>
        <TidyUpButton />
      </Controls>
      {hasNodes && <MiniMap nodeColor={minimapNodeColor} pannable zoomable style={minimapSize} />}
      <CanvasOnboarding />
      <ComparisonBanner />
      <UntestedBanner />
      <RemovedNodeOutlines />
    </>
  );
}

export function WorkflowCanvas() {
  const canvasState = useWorkflowStore(useShallow(selectCanvasState));
  const edges = useSimulationEdges(useUntestedEdges(useHighlightedEdges(canvasState.edges)));
  const isSimulating = useWorkflowStore(selectIsSimulating);
  const showNodeStep = useWorkflowStore((state) => state.showNodeStep);
  const { addNodeAtScreenPoint } = useNodePlacement();
  const fitWorkflow = useFitWorkflow();
  useDuplicateShortcut();
  useOpenSharedLink();

  // Only fit a restored workflow. React Flow's `fitView` prop would wait for the first node on
  // an empty canvas and then jump the view away from where it was dropped.
  const handleInit = () => {
    if (canvasState.nodes.length > 0) {
      fitWorkflow();
    }
  };

  const handleDrop = (event: DragEvent) => {
    const kind = readPaletteDrop(event);
    if (kind) {
      event.preventDefault();
      addNodeAtScreenPoint(kind, { x: event.clientX, y: event.clientY });
    }
  };

  // Editing is locked during a simulation, and clicking a node shows its step instead.
  return (
    <ReactFlow
      {...canvasState}
      edges={edges}
      nodeTypes={nodeTypes}
      defaultEdgeOptions={defaultEdgeOptions}
      // Arrowheads then take the edge colour from the theme.
      defaultMarkerColor={null}
      deleteKeyCode={isSimulating ? null : deleteKeys}
      minZoom={MIN_ZOOM}
      nodesDraggable={!isSimulating}
      nodesConnectable={!isSimulating}
      elementsSelectable={!isSimulating}
      onNodeClick={isSimulating ? (_event, node) => showNodeStep(node.id) : undefined}
      onInit={handleInit}
      onDragOver={allowPaletteDrop}
      onDrop={isSimulating ? undefined : handleDrop}
    >
      <CanvasOverlays hasNodes={canvasState.nodes.length > 0} />
    </ReactFlow>
  );
}
