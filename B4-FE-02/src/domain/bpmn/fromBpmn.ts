import { createId } from '@/lib/ids';

import { placeNodes } from '../layout';
import type { Position, Workflow, WorkflowEdge } from '../types';

import type { BpmnBounds, BpmnDocument, BpmnFlow } from './bpmnDocument';
import { mapBpmnElement, type ElementMapping } from './mapBpmnElement';

export type FromBpmnResult =
  { ok: true; workflow: Workflow; leftOut: string[] } | { ok: false; errors: string[] };

// Not steps of the process, such as lanes and notes, so they're skipped without a mention.
const IGNORED_TYPES = new Set([
  'laneSet',
  'textAnnotation',
  'association',
  'documentation',
  'extensionElements',
  'dataObject',
  'dataObjectReference',
  'dataStoreReference',
]);

// BPMN shapes are much smaller than FlowCanvas cards, so the diagram is spread out to fit them.
const SCALE_X = 3;
const SCALE_Y = 2;

const scaledCentre = ({ x, y, width, height }: BpmnBounds): Position => ({
  x: Math.round((x + width / 2) * SCALE_X),
  y: Math.round((y + height / 2) * SCALE_Y),
});

function groupBySource(flows: readonly BpmnFlow[]): Map<string, BpmnFlow[]> {
  const groups = new Map<string, BpmnFlow[]>();
  for (const flow of flows) {
    groups.set(flow.sourceId, [...(groups.get(flow.sourceId) ?? []), flow]);
  }
  return groups;
}

interface Mapped {
  mappings: ReadonlyMap<string, ElementMapping>;
  outgoing: ReadonlyMap<string, BpmnFlow[]>;
}

// Follows a flow through gateways that only merge paths, to the step it leads to. A flow into
// an end event, or into something left out, leads nowhere.
function findTarget(
  { mappings, outgoing }: Mapped,
  elementId: string,
  passed = new Set<string>(),
): string | undefined {
  const mapping = mappings.get(elementId);
  if (mapping?.kind === 'step') {
    return elementId;
  }
  if (mapping?.kind !== 'passThrough' || passed.has(elementId)) {
    return undefined;
  }
  const next = outgoing.get(elementId)?.[0];
  return next && findTarget({ mappings, outgoing }, next.targetId, passed.add(elementId));
}

function buildEdges(flows: readonly BpmnFlow[], mapped: Mapped): WorkflowEdge[] {
  return flows.flatMap((flow) => {
    const source = mapped.mappings.get(flow.sourceId);
    const target = findTarget(mapped, flow.targetId);
    return source?.kind === 'step' && target
      ? [{ id: flow.id, source: flow.sourceId, target, sourceHandle: source.handleOf(flow.id) }]
      : [];
  });
}

/**
 * Maps a BPMN process to a workflow. Start events become triggers, tasks become actions,
 * exclusive gateways that split in two become conditions and timer events become delays.
 * Gateways that only merge paths are passed through, and end events end the path. Everything
 * else is left out and named in `leftOut`. Positions come from the diagram where it has them.
 */
export function fromBpmn(document: BpmnDocument): FromBpmnResult {
  const outgoing = groupBySource(document.flows);
  const mappings = new Map(
    document.elements
      .filter((element) => !IGNORED_TYPES.has(element.type))
      .map((element) => [element.id, mapBpmnElement(element, outgoing.get(element.id) ?? [])]),
  );
  const mapped = [...mappings.values()];
  const nodes = mapped.flatMap((mapping) => (mapping.kind === 'step' ? [mapping.node] : []));
  if (!nodes.some((node) => node.kind === 'trigger')) {
    return { ok: false, errors: ['The process has no start event, so nothing would start it.'] };
  }

  const edges = buildEdges(document.flows, { mappings, outgoing });
  const positionOf = (elementId: string) => {
    const bounds = document.bounds.get(elementId);
    return bounds && scaledCentre(bounds);
  };
  return {
    ok: true,
    workflow: {
      id: createId('wf'),
      name: document.name || 'Imported process',
      nodes: placeNodes({ nodes, edges }, positionOf),
      edges,
    },
    leftOut: mapped.flatMap((mapping) =>
      mapping.kind === 'unsupported' ? [mapping.description] : [],
    ),
  };
}
