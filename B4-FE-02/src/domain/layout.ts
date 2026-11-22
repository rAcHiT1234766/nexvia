import { buildGraph, type Graph } from './graph';
import { listOutputHandles } from './nodes/registry';
import type { Position, Workflow, WorkflowEdge, WorkflowNode } from './types';

export interface Size {
  width: number;
  height: number;
}

// For nodes the canvas hasn't measured yet.
const DEFAULT_SIZE: Size = { width: 240, height: 80 };
const COLUMN_GAP = 80;
const ROW_GAP = 48;

function groupBy<TItem, TKey>(items: readonly TItem[], keyOf: (item: TItem) => TKey) {
  const groups = new Map<TKey, TItem[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) {
      group.push(item);
    } else {
      groups.set(key, [item]);
    }
  }
  return groups;
}

// Outgoing edges in output order, so a condition's Yes path is visited before its No path, and
// an action's usual next step before its failure path.
function outgoingInOrder(graph: Graph, nodeId: string): WorkflowEdge[] {
  const node = graph.nodeById.get(nodeId);
  const handles = node ? listOutputHandles(node.kind) : [];
  return (graph.outgoing.get(nodeId) ?? [])
    .filter((edge) => graph.nodeById.has(edge.target))
    .sort(
      (first, second) => handles.indexOf(first.sourceHandle) - handles.indexOf(second.sourceHandle),
    );
}

interface Traversal {
  // Nodes in the order a depth-first search from the trigger first reaches them.
  visitOrder: string[];
  // Reversed finishing order: every node comes after the nodes whose forward edges lead to it.
  topologicalOrder: string[];
  // Every edge except those that close a loop, so following them always moves forward.
  forwardEdges: WorkflowEdge[];
}

function traverse(graph: Graph): Traversal {
  const states = new Map<string, 'visiting' | 'done'>();
  const visitOrder: string[] = [];
  const finishOrder: string[] = [];
  const forwardEdges: WorkflowEdge[] = [];

  const visit = (nodeId: string) => {
    states.set(nodeId, 'visiting');
    visitOrder.push(nodeId);
    for (const edge of outgoingInOrder(graph, nodeId)) {
      const targetState = states.get(edge.target);
      if (targetState !== 'visiting') {
        forwardEdges.push(edge);
      }
      if (targetState === undefined) {
        visit(edge.target);
      }
    }
    finishOrder.push(nodeId);
    states.set(nodeId, 'done');
  };

  // The trigger first, then anything it doesn't lead to, starting with nodes nothing leads to.
  const startPriority = (nodeId: string) =>
    graph.nodeById.get(nodeId)?.kind === 'trigger' ? 0 : graph.incoming.get(nodeId)?.length ? 2 : 1;
  for (const nodeId of [...graph.nodeIds].sort(
    (first, second) => startPriority(first) - startPriority(second),
  )) {
    if (!states.has(nodeId)) {
      visit(nodeId);
    }
  }
  return { visitOrder, topologicalOrder: finishOrder.reverse(), forwardEdges };
}

// Each node goes one column after the furthest node leading to it, so forward edges point right.
function assignColumns({ topologicalOrder, forwardEdges }: Traversal): Map<string, number> {
  const columns = new Map(topologicalOrder.map((nodeId) => [nodeId, 0]));
  const edgesBySource = groupBy(forwardEdges, (edge) => edge.source);
  for (const nodeId of topologicalOrder) {
    const column = columns.get(nodeId) ?? 0;
    for (const edge of edgesBySource.get(nodeId) ?? []) {
      columns.set(edge.target, Math.max(columns.get(edge.target) ?? 0, column + 1));
    }
  }
  return columns;
}

interface Placement {
  traversal: Traversal;
  columns: Map<string, number>;
  sizeOf: (nodeId: string) => Size;
}

function columnLefts({ columns, sizeOf }: Placement): number[] {
  const widths: number[] = [];
  for (const [nodeId, column] of columns) {
    widths[column] = Math.max(widths[column] ?? 0, sizeOf(nodeId).width);
  }
  const lefts: number[] = [];
  let left = 0;
  for (const width of widths) {
    lefts.push(left);
    left += (width ?? 0) + COLUMN_GAP;
  }
  return lefts;
}

// Column by column, each node is centred on the nodes leading to it, then pushed down until it
// clears the node above. Nodes with the same target keep the visit order, so Yes sits above No.
function assignTops(placement: Placement): Map<string, number> {
  const { traversal, columns, sizeOf } = placement;
  const centres = new Map<string, number>();
  const tops = new Map<string, number>();
  const sourcesByTarget = groupBy(traversal.forwardEdges, (edge) => edge.target);
  const nodesByColumn = groupBy(traversal.visitOrder, (nodeId) => columns.get(nodeId) ?? 0);

  for (let column = 0; nodesByColumn.has(column); column += 1) {
    const targetCentre = (nodeId: string) => {
      const sourceCentres = (sourcesByTarget.get(nodeId) ?? []).map(
        (edge) => centres.get(edge.source) ?? 0,
      );
      return sourceCentres.length > 0
        ? sourceCentres.reduce((sum, centre) => sum + centre, 0) / sourceCentres.length
        : Infinity;
    };
    const nodeIds = (nodesByColumn.get(column) ?? []).toSorted(
      (first, second) => targetCentre(first) - targetCentre(second),
    );

    let nextFreeTop = 0;
    for (const nodeId of nodeIds) {
      const { height } = sizeOf(nodeId);
      const wantedTop = targetCentre(nodeId) - height / 2;
      const top = Number.isFinite(wantedTop) ? Math.max(wantedTop, nextFreeTop) : nextFreeTop;
      tops.set(nodeId, top);
      centres.set(nodeId, top + height / 2);
      nextFreeTop = top + height + ROW_GAP;
    }
  }
  return tops;
}

/**
 * Lays the workflow out from left to right in columns, starting at the trigger. Each node goes
 * one column after the furthest node leading to it, so every edge points right except the ones
 * that close a loop. Rows follow the paths: a node lines up with the nodes leading to it, and a
 * condition's Yes path sits above its No path. Sizes are the nodes' sizes on the canvas.
 */
export function layoutWorkflow(
  workflow: Pick<Workflow, 'nodes' | 'edges'>,
  sizes: ReadonlyMap<string, Size>,
): Map<string, Position> {
  const traversal = traverse(buildGraph(workflow));
  const placement: Placement = {
    traversal,
    columns: assignColumns(traversal),
    sizeOf: (nodeId) => sizes.get(nodeId) ?? DEFAULT_SIZE,
  };
  const lefts = columnLefts(placement);
  const tops = assignTops(placement);

  return new Map(
    traversal.visitOrder.map((nodeId) => [
      nodeId,
      {
        x: lefts[placement.columns.get(nodeId) ?? 0] ?? 0,
        y: Math.round(tops.get(nodeId) ?? 0),
      },
    ]),
  );
}

/**
 * Gives each node the position `positionOf` has for it, and lays out the rest as Tidy up would,
 * for imported files that don't say where every step goes.
 */
export function placeNodes(
  workflow: Pick<Workflow, 'nodes' | 'edges'>,
  positionOf: (nodeId: string) => Position | undefined,
): WorkflowNode[] {
  const tidyPositions = layoutWorkflow(workflow, new Map());
  return workflow.nodes.map((node) => ({
    ...node,
    position: positionOf(node.id) ?? tidyPositions.get(node.id) ?? node.position,
  }));
}
