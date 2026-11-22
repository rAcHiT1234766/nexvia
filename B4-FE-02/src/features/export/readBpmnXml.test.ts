/**
 * @jest-environment jsdom
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { BpmnDocument } from '@/domain/bpmn/bpmnDocument';
import { fromBpmn } from '@/domain/bpmn/fromBpmn';
import type { Workflow } from '@/domain/types';

import { readBpmnXml } from './readBpmnXml';

const readFixture = (name: string) =>
  readFileSync(join(__dirname, '../../../tests/fixtures/bpmn', name), 'utf8');

function readDocument(text: string): BpmnDocument {
  const result = readBpmnXml(text);
  if (!result.ok) {
    throw new Error(result.error);
  }
  return result.document;
}

function importFixture(name: string) {
  const result = fromBpmn(readDocument(readFixture(name)));
  if (!result.ok) {
    throw new Error(result.errors.join('\n'));
  }
  return result;
}

const steps = ({ nodes }: Workflow) => nodes.map(({ id, kind, name }) => `${kind} ${id} ${name}`);
const links = ({ edges }: Workflow) =>
  edges.map((edge) => `${edge.source} -${edge.sourceHandle}-> ${edge.target}`);

describe('readBpmnXml', () => {
  it("reads a process's elements, flows and diagram shapes", () => {
    const { name, elements, flows, bounds } = readDocument(readFixture('invoice-approval.bpmn'));

    expect(name).toBe('Invoice approval');
    expect(elements.slice(0, 2)).toEqual([
      {
        id: 'StartEvent_invoice',
        type: 'startEvent',
        name: 'Invoice received',
        eventType: 'message',
        messageName: 'invoice.received',
        timerDuration: undefined,
        defaultFlowId: undefined,
      },
      expect.objectContaining({ type: 'exclusiveGateway', defaultFlowId: 'Flow_small' }),
    ]);
    expect(elements.find((element) => element.id === 'Event_wait')).toMatchObject({
      eventType: 'timer',
      timerDuration: 'P2D',
    });
    expect(flows[1]).toEqual({
      id: 'Flow_large',
      sourceId: 'Gateway_amount',
      targetId: 'Activity_approve',
      condition: '${amount > 10000}',
    });
    expect(bounds.get('Activity_approve')).toEqual({ x: 350, y: 80, width: 100, height: 80 });
  });

  it("reads files that don't use a prefix for BPMN elements", () => {
    const document = readDocument(
      `<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL">
        <process id="p"><startEvent id="s" name="Go" /></process>
      </definitions>`,
    );

    expect(document.elements).toEqual([expect.objectContaining({ id: 's', type: 'startEvent' })]);
  });

  it.each([
    ["text that isn't XML", 'not <xml', "It isn't valid XML."],
    [
      'XML without a process',
      '<svg xmlns="http://www.w3.org/2000/svg" />',
      "It doesn't contain a BPMN process.",
    ],
  ])('rejects %s', (_description, text, error) => {
    expect(readBpmnXml(text)).toEqual({ ok: false, error });
  });
});

describe('importing the BPMN fixtures', () => {
  it('gives the invoice approval its steps, paths and positions', () => {
    const { workflow, leftOut } = importFixture('invoice-approval.bpmn');

    expect(steps(workflow)).toEqual([
      'trigger StartEvent_invoice Invoice received',
      'condition Gateway_amount Amount over 10,000?',
      'action Activity_approve Ask manager to approve',
      'delay Event_wait Wait for approval',
      'action Activity_pay Prepare bank transfer',
      'action Activity_notify Send remittance advice',
    ]);
    expect(links(workflow)).toEqual([
      'StartEvent_invoice -out-> Gateway_amount',
      'Gateway_amount -true-> Activity_approve',
      'Gateway_amount -false-> Activity_pay',
      'Activity_approve -out-> Event_wait',
      'Event_wait -out-> Activity_pay',
      'Activity_pay -out-> Activity_notify',
    ]);
    // Shape centres, spread out three times across and twice down.
    expect(workflow.nodes.map((node) => node.position)).toEqual(
      [510, 810, 1200, 1590, 2280, 2760].map((x) => ({ x, y: 240 })),
    );
    expect(leftOut).toEqual([]);
  });

  it('names the parts of the order handling it leaves out', () => {
    const { workflow, leftOut } = importFixture('order-handling.bpmn');

    expect(steps(workflow)).toEqual([
      'trigger StartEvent_order Order received',
      'action Activity_reserve Reserve stock',
      'action Activity_apology Tell customer about delay',
      'action Activity_ship Ship order',
      'action Activity_bill Send invoice',
    ]);
    expect(links(workflow)).toEqual(['StartEvent_order -out-> Activity_reserve']);
    expect(leftOut).toEqual([
      'boundary event "Reservation timed out"',
      'parallel gateway "Ship and bill"',
      'parallel gateway',
    ]);
  });
});
