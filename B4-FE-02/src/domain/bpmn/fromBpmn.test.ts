import { layoutWorkflow } from '../layout';
import type { Workflow } from '../types';

import type { BpmnBounds, BpmnElement, BpmnFlow } from './bpmnDocument';
import { fromBpmn } from './fromBpmn';

const element = (id: string, type: string, details: Partial<BpmnElement> = {}): BpmnElement => ({
  id,
  type,
  name: id,
  ...details,
});
const flow = (sourceId: string, targetId: string, condition?: string): BpmnFlow => ({
  id: `${sourceId}->${targetId}`,
  sourceId,
  targetId,
  condition,
});
const start = element('start', 'startEvent');

function importProcess(
  elements: BpmnElement[],
  flows: BpmnFlow[] = [],
  bounds = new Map<string, BpmnBounds>(),
) {
  const result = fromBpmn({ name: 'Order handling', elements, flows, bounds });
  if (!result.ok) {
    throw new Error(result.errors.join('\n'));
  }
  return result;
}

const nodeById = ({ nodes }: Workflow, id: string) => nodes.find((node) => node.id === id);
const links = ({ edges }: Workflow) =>
  edges.map((edge) => `${edge.source} -${edge.sourceHandle}-> ${edge.target}`);

describe('fromBpmn', () => {
  it.each([
    ['a plain start event', {}, { triggerType: 'manual', eventName: '' }],
    [
      'a message start event',
      { eventType: 'message', messageName: 'order.placed' },
      { triggerType: 'event', eventName: 'order.placed' },
    ],
    ['a timer start event', { eventType: 'timer' }, { triggerType: 'schedule' }],
  ])('turns %s into a trigger', (_description, details, config) => {
    const { workflow } = importProcess([element('start', 'startEvent', details)]);

    expect(nodeById(workflow, 'start')).toMatchObject({ kind: 'trigger', config });
  });

  it('turns tasks into actions that call an API, and send tasks into emails', () => {
    const tasks = ['serviceTask', 'userTask', 'task', 'sendTask'].map((type) =>
      element(type, type),
    );
    const { workflow } = importProcess([start, ...tasks]);

    expect(workflow.nodes.slice(1).map((node) => [node.name, node.kind, node.config])).toEqual([
      ['serviceTask', 'action', expect.objectContaining({ actionType: 'http_request' })],
      ['userTask', 'action', expect.objectContaining({ actionType: 'http_request' })],
      ['task', 'action', expect.objectContaining({ actionType: 'http_request' })],
      ['sendTask', 'action', expect.objectContaining({ actionType: 'send_email' })],
    ]);
  });

  it('turns a gateway that splits in two into a condition, with the default flow as No', () => {
    const { workflow } = importProcess(
      [
        start,
        element('check', 'exclusiveGateway', { defaultFlowId: 'check->small' }),
        element('small', 'task'),
        element('large', 'task'),
      ],
      [flow('start', 'check'), flow('check', 'small'), flow('check', 'large', '${amount > 10000}')],
    );

    expect(links(workflow)).toEqual([
      'start -out-> check',
      'check -false-> small',
      'check -true-> large',
    ]);
    expect(nodeById(workflow, 'check')?.config).toMatchObject({
      match: 'all',
      rules: [
        {
          field: 'trigger.amount',
          operator: 'greater_than',
          value: '10000',
        },
      ],
    });
  });

  it("leaves a condition it can't read for the user, and keeps it in the description", () => {
    const { workflow } = importProcess(
      [start, element('check', 'exclusiveGateway'), element('yes', 'task'), element('no', 'task')],
      [flow('check', 'yes', '${amount > 100 && vip}'), flow('check', 'no')],
    );

    expect(nodeById(workflow, 'check')).toMatchObject({
      config: { rules: [] },
      description: 'The BPMN condition was ${amount > 100 && vip}',
    });
  });

  it('passes through gateways that only merge paths', () => {
    const { workflow } = importProcess(
      [
        start,
        element('merge', 'exclusiveGateway'),
        element('again', 'exclusiveGateway'),
        element('pay', 'task'),
      ],
      [flow('start', 'merge'), flow('merge', 'again'), flow('again', 'pay')],
    );

    expect(workflow.nodes.map((node) => node.id)).toEqual(['start', 'pay']);
    expect(workflow.edges).toEqual([
      { id: 'start->merge', source: 'start', target: 'pay', sourceHandle: 'out' },
    ]);
  });

  it.each([
    ['P2D', 2, 'days'],
    ['PT4H', 4, 'hours'],
    ['PT90M', 90, 'minutes'],
    ['PT1H30M', 90, 'minutes'],
    ['P1W', 7, 'days'],
    ['PT30S', null, 'hours'],
  ])('turns a timer event waiting %s into a delay', (timerDuration, amount, unit) => {
    const wait = element('wait', 'intermediateCatchEvent', { eventType: 'timer', timerDuration });
    const { workflow } = importProcess([start, wait]);

    expect(nodeById(workflow, 'wait')).toMatchObject({
      kind: 'delay',
      config: { mode: 'duration', amount, unit },
    });
  });

  it('ends the path at an end event', () => {
    const { workflow } = importProcess(
      [start, element('done', 'endEvent')],
      [flow('start', 'done')],
    );

    expect(workflow.nodes.map((node) => node.id)).toEqual(['start']);
    expect(workflow.edges).toEqual([]);
  });

  it("names what it leaves out, but not lanes and notes, which aren't steps", () => {
    const { leftOut, workflow } = importProcess(
      [
        start,
        element('split', 'parallelGateway', { name: 'Ship and bill' }),
        element('timeout', 'boundaryEvent', { name: '' }),
        element('choose', 'exclusiveGateway', { name: 'Which carrier?' }),
        element('lanes', 'laneSet'),
        element('note', 'textAnnotation'),
      ],
      [flow('start', 'split'), ...['a', 'b', 'c'].map((target) => flow('choose', target))],
    );

    expect(leftOut).toEqual([
      'parallel gateway "Ship and bill"',
      'boundary event',
      'exclusive gateway "Which carrier?" with 3 outgoing paths',
    ]);
    expect(workflow.edges).toEqual([]);
  });

  it('refuses a process without a start event', () => {
    expect(
      fromBpmn({ name: '', elements: [element('pay', 'task')], flows: [], bounds: new Map() }),
    ).toEqual({
      ok: false,
      errors: ['The process has no start event, so nothing would start it.'],
    });
  });

  it('places steps where the diagram has them, spread out for the larger cards', () => {
    const bounds = new Map([['pay', { x: 100, y: 50, width: 100, height: 80 }]]);
    const { workflow } = importProcess(
      [start, element('pay', 'task')],
      [flow('start', 'pay')],
      bounds,
    );

    expect(nodeById(workflow, 'pay')?.position).toEqual({ x: 450, y: 180 });
    // The start event has no shape, so it's laid out as Tidy up would.
    expect(nodeById(workflow, 'start')?.position).toEqual(
      layoutWorkflow(workflow, new Map()).get('start'),
    );
  });

  it('names a process without a name', () => {
    const result = fromBpmn({ name: '', elements: [start], flows: [], bounds: new Map() });

    expect(result.ok && result.workflow.name).toBe('Imported process');
  });
});
