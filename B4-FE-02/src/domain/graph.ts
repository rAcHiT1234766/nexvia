import type { Workflow, WorkflowEdge, WorkflowNode } from './types';

export interface Graph {
  nodeIds: string[];
  nodeById: Map<string, WorkflowNode>;
  outgoing: Map<string, WorkflowEdge[]>;
  incoming: Map<string, WorkflowEdge[]>;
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

/** Every node that can run before `nodeId`, found by walking incoming edges backwards. */
export function findAncestors(graph: Graph, nodeId: string): Set<string> {
  const ancestors = new Set<string>();
  const queue = [nodeId];
  // for...of also visits items pushed while looping, which makes this a breadth-first walk.
  for (const current of queue) {
    for (const edge of graph.incoming.get(current) ?? []) {
      if (!ancestors.has(edge.source)) {
        ancestors.add(edge.source);
        queue.push(edge.source);
      }
    }
  }
  return ancestors;
}
