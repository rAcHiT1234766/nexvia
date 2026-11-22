import type { Workflow, WorkflowEdge, WorkflowNode, WorkflowNodeOf } from './types';

export interface Graph {
  nodeIds: string[];
  nodeById: Map<string, WorkflowNode>;
  outgoing: Map<string, WorkflowEdge[]>;
  incoming: Map<string, WorkflowEdge[]>;
}

export interface Cycle {
  // In the order the loop runs, starting anywhere in it.
  nodeIds: string[];
  edgeIds: string[];
}

// The step a run starts from. Validation reports a workflow with no trigger or several.
export function findTrigger(nodes: readonly WorkflowNode[]): WorkflowNodeOf<'trigger'> | undefined {
  return nodes.find((node): node is WorkflowNodeOf<'trigger'> => node.kind === 'trigger');
}

export function buildGraph({ nodes, edges }: Pick<Workflow, 'nodes' | 'edges'>): Graph {
  const graph: Graph = {
    nodeIds: nodes.map((node) => node.id),
    nodeById: new Map(nodes.map((node) => [node.id, node])),
    outgoing: new Map(nodes.map((node) => [node.id, []])),
    incoming: new Map(nodes.map((node) => [node.id, []])),
  };
  for (const edge of edges) {
    graph.outgoing.get(edge.source)?.push(edge);
    graph.incoming.get(edge.target)?.push(edge);
  }
  return graph;
}

// Breadth-first walk that returns every node reached, not counting the start nodes themselves
// unless a path leads back to them. `isDone` lets a caller stop once it has what it needs.
function walk(
  startIds: readonly string[],
  nextIds: (nodeId: string) => string[],
  isDone: (visited: ReadonlySet<string>) => boolean = () => false,
): Set<string> {
  const visited = new Set<string>();
  const queue = [...startIds];
  // for...of also visits items pushed while looping.
  for (const current of queue) {
    if (isDone(visited)) {
      break;
    }
    for (const next of nextIds(current)) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return visited;
}

const previousIds = (graph: Graph) => (nodeId: string) =>
  (graph.incoming.get(nodeId) ?? []).map((edge) => edge.source);

/** Every node that can run before `nodeId`, found by walking incoming edges backwards. */
export function findAncestors(graph: Graph, nodeId: string): Set<string> {
  return walk([nodeId], previousIds(graph));
}

/**
 * Which of `candidateIds` can run before `nodeId`. The walk stops once all of them are found,
 * which is usually within a step or two, so checking every node stays fast on large workflows.
 */
export function findUpstream(
  graph: Graph,
  nodeId: string,
  candidateIds: readonly string[],
): string[] {
  const visited = walk([nodeId], previousIds(graph), (seen) =>
    candidateIds.every((id) => seen.has(id)),
  );
  return candidateIds.filter((id) => visited.has(id));
}

/** The start nodes plus every node a run can reach from them by following edges. */
export function findReachable(graph: Graph, startIds: readonly string[]): Set<string> {
  const reached = walk(startIds, (id) => (graph.outgoing.get(id) ?? []).map((edge) => edge.target));
  return new Set([...startIds, ...reached]);
}

/**
 * Finds loops with a depth-first search: reaching a node that is still on the current path means
 * the path has come back to itself. Recursion is fine for workflows of a few hundred nodes.
 */
export function findCycles(graph: Graph): Cycle[] {
  const states = new Map<string, 'visiting' | 'done'>();
  const pathNodeIds: string[] = [];
  // pathEdgeIds[i] is the edge from pathNodeIds[i] to pathNodeIds[i + 1].
  const pathEdgeIds: string[] = [];
  const cycles: Cycle[] = [];

  const visit = (nodeId: string) => {
    states.set(nodeId, 'visiting');
    pathNodeIds.push(nodeId);

    for (const edge of graph.outgoing.get(nodeId) ?? []) {
      const nextState = states.get(edge.target);
      if (nextState === 'visiting') {
        const start = pathNodeIds.indexOf(edge.target);
        cycles.push({
          nodeIds: pathNodeIds.slice(start),
          edgeIds: [...pathEdgeIds.slice(start), edge.id],
        });
      } else if (nextState === undefined && graph.nodeById.has(edge.target)) {
        pathEdgeIds.push(edge.id);
        visit(edge.target);
        pathEdgeIds.pop();
      }
    }

    pathNodeIds.pop();
    states.set(nodeId, 'done');
  };

  for (const nodeId of graph.nodeIds) {
    if (!states.has(nodeId)) {
      visit(nodeId);
    }
  }
  return cycles;
}
