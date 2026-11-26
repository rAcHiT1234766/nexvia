import { canConnect } from '@/domain/connections';
import { simulateWorkflow } from '@/domain/simulation/simulateWorkflow';
import type { WorkflowEdge } from '@/domain/types';
import { validateWorkflow } from '@/domain/validation/validateWorkflow';
import { tryParseJson } from '@/lib/json';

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

    it('passes validation without errors or warnings', () => {
      const messages = validateWorkflow(sample).issues.map((issue) => issue.message);
      expect(messages).toEqual([]);
    });

    it('simulates to the end with its sample payload, with every value it reads', () => {
      const trigger = sample.nodes.find((node) => node.kind === 'trigger');
      const event = trigger?.kind === 'trigger' ? tryParseJson(trigger.config.samplePayload) : {};
      const run = simulateWorkflow(sample, event, Date.parse('2026-11-21T09:00:00Z'));

      expect(run.status).toBe('completed');
      expect(run.steps.flatMap((step) => step.logs)).not.toContainEqual(
        expect.stringMatching(/no value/),
      );
    });

    it('uses unique node and edge ids', () => {
      const ids = [...sample.nodes, ...sample.edges].map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  },
);
