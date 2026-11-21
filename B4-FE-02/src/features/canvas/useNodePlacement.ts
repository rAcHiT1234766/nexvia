import { useReactFlow, useStoreApi, type XYPosition } from '@xyflow/react';

import type { NodeKind } from '@/domain/types';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import type { FlowNode } from '@/store/workflowMapping';

import { NODE_WIDTH } from './nodeAppearance';

// Roughly half a node, so a clicked node lands centred in the view.
const HALF_NODE_SIZE = { x: NODE_WIDTH / 2, y: 40 };
const STACK_OFFSET = 32;

export function useNodePlacement() {
  const { screenToFlowPosition } = useReactFlow();
  const reactFlowStore = useStoreApi();
  const addNode = useWorkflowStore((state) => state.addNode);

  const addNodeAtScreenPoint = (kind: NodeKind, point: XYPosition) => {
    addNode(kind, screenToFlowPosition(point));
  };

  const addNodeAtViewportCenter = (kind: NodeKind) => {
    const {
      width,
      height,
      transform: [panX, panY, zoom],
    } = reactFlowStore.getState();
    const center = {
      x: (width / 2 - panX) / zoom - HALF_NODE_SIZE.x,
      y: (height / 2 - panY) / zoom - HALF_NODE_SIZE.y,
    };
    addNode(kind, findFreeSpot(center, useWorkflowStore.getState().nodes));
  };

  return { addNodeAtScreenPoint, addNodeAtViewportCenter };
}

// Clicking a palette item repeatedly would otherwise stack nodes on top of each other.
function findFreeSpot(position: XYPosition, nodes: FlowNode[]): XYPosition {
  const isTaken = (spot: XYPosition) =>
    nodes.some(
      (node) =>
        Math.abs(node.position.x - spot.x) < STACK_OFFSET &&
        Math.abs(node.position.y - spot.y) < STACK_OFFSET,
    );

  let spot = position;
  while (isTaken(spot)) {
    spot = { x: spot.x + STACK_OFFSET, y: spot.y + STACK_OFFSET };
  }
  return spot;
}
