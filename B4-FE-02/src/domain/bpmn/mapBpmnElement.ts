import type { DelayConfig } from '../nodes/delay';
import { nodeDefinitions } from '../nodes/registry';
import type { TriggerConfig } from '../nodes/trigger';
import { workflowNodeSchema, type ConfigByKind, type NodeKind, type WorkflowNode } from '../types';

import type { BpmnElement, BpmnFlow } from './bpmnDocument';
import { ruleFromExpression } from './ruleFromExpression';

export type ElementMapping =
  | { kind: 'step'; node: WorkflowNode; handleOf: (flowId: string) => string }
  // A gateway that only merges paths: flows into it carry on to where it leads.
  | { kind: 'passThrough' }
  | { kind: 'end' }
  | { kind: 'unsupported'; description: string };

const TASK_TYPES = new Set([
  'task',
  'serviceTask',
  'sendTask',
  'userTask',
  'manualTask',
  'scriptTask',
  'businessRuleTask',
  'receiveTask',
]);

const triggerTypeByEvent = new Map<string | undefined, TriggerConfig['triggerType']>([
  ['message', 'event'],
  ['timer', 'schedule'],
]);

const MINUTES_PER_UNIT = { days: 1440, hours: 60, minutes: 1 } as const;
const ISO_DURATION = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/;

// "parallel gateway "Split order"", for messages about elements that are left out.
const describeElement = ({ type, name }: BpmnElement) =>
  `${type.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}${name ? ` "${name}"` : ''}`;

function createStep<TKind extends NodeKind>(
  element: BpmnElement,
  kind: TKind,
  config: Partial<ConfigByKind[TKind]>,
  description?: string,
): WorkflowNode {
  return workflowNodeSchema.parse({
    id: element.id,
    kind,
    name: element.name,
    description,
    config: { ...nodeDefinitions[kind].createDefaultConfig(), ...config },
    position: { x: 0, y: 0 },
  });
}

const singleOutput = (node: WorkflowNode): ElementMapping => ({
  kind: 'step',
  node,
  handleOf: () => 'out',
});

// P2D, PT4H or PT90M. Weeks and mixes such as PT1H30M become the largest unit that fits
// exactly. A duration this can't read, such as one in seconds, leaves the amount to fill in.
function delayFromDuration(duration = ''): Partial<DelayConfig> {
  const parts = ISO_DURATION.exec(duration.trim())?.slice(1) ?? [];
  const [weeks = 0, days = 0, hours = 0, minutes = 0] = parts.map((part) => Number(part ?? 0));
  const totalMinutes = ((weeks * 7 + days) * 24 + hours) * 60 + minutes;
  const unit = (['days', 'hours', 'minutes'] as const).find(
    (candidate) => totalMinutes % MINUTES_PER_UNIT[candidate] === 0,
  );
  return totalMinutes > 0 && unit
    ? { mode: 'duration', amount: totalMinutes / MINUTES_PER_UNIT[unit], unit }
    : { mode: 'duration', amount: null };
}

// The default flow, or else a flow without a condition, is the No path: the one taken when the
// rule doesn't match. The other flow's condition becomes the rule, if it's simple enough.
function mapExclusiveGateway(element: BpmnElement, outgoing: readonly BpmnFlow[]): ElementMapping {
  const [first, second] = outgoing;
  if (outgoing.length === 1) {
    return { kind: 'passThrough' };
  }
  if (outgoing.length !== 2 || !first || !second) {
    const paths = `${outgoing.length} outgoing paths`;
    return { kind: 'unsupported', description: `${describeElement(element)} with ${paths}` };
  }
  const isNoPath = (flow: BpmnFlow) => flow.id === element.defaultFlowId || !flow.condition;
  const yesPath = isNoPath(first) && !isNoPath(second) ? second : first;
  const rule = yesPath.condition ? ruleFromExpression(yesPath.condition) : undefined;
  const description =
    yesPath.condition && !rule ? `The BPMN condition was ${yesPath.condition}` : undefined;
  return {
    kind: 'step',
    node: createStep(element, 'condition', { rules: rule ? [rule] : [] }, description),
    handleOf: (flowId) => (flowId === yesPath.id ? 'true' : 'false'),
  };
}

/** What one BPMN element becomes in a workflow, given the flows that leave it. */
export function mapBpmnElement(
  element: BpmnElement,
  outgoing: readonly BpmnFlow[],
): ElementMapping {
  if (element.type === 'startEvent') {
    const triggerType = triggerTypeByEvent.get(element.eventType) ?? 'manual';
    const eventName = element.messageName ?? '';
    return singleOutput(createStep(element, 'trigger', { triggerType, eventName }));
  }
  if (TASK_TYPES.has(element.type)) {
    const actionType = element.type === 'sendTask' ? 'send_email' : 'http_request';
    return singleOutput(createStep(element, 'action', { actionType }));
  }
  if (element.type === 'exclusiveGateway') {
    return mapExclusiveGateway(element, outgoing);
  }
  if (element.type === 'intermediateCatchEvent' && element.eventType === 'timer') {
    return singleOutput(createStep(element, 'delay', delayFromDuration(element.timerDuration)));
  }
  if (element.type === 'endEvent') {
    return { kind: 'end' };
  }
  return { kind: 'unsupported', description: describeElement(element) };
}
