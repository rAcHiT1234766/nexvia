import { canConnect } from '@/domain/connections';
import { validateNodeConfig } from '@/domain/nodes/registry';
import type { WorkflowEdge } from '@/domain/types';

import { sampleWorkflows } from '.';

describe.each(sampleWorkflows.map((sample) => [sample.name, sample] as const))(
  'the %s sample',
  (_name, sample) => {
    it('only uses connections the editor would allow when drawing them', () => {
      const drawnEdges: WorkflowEdge[] = [];
      for (const edge of sample.edges) {
        expect(canConnect({ nodes: sample.nodes, edges: drawnEdges }, edge)).toBe(true);
        drawnEdges.push(edge);
      }
    });

    it('has every node fully configured', () => {
      const issues = sample.nodes.flatMap((node) =>
        validateNodeConfig(node).map((issue) => `${node.name}: ${issue.message}`),
      );
      expect(issues).toEqual([]);
    });

    it('uses unique node and edge ids', () => {
      const ids = [...sample.nodes, ...sample.edges].map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  },
);
