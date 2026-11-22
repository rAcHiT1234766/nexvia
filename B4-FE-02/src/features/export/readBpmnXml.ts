import type { BpmnBounds, BpmnDocument, BpmnElement, BpmnFlow } from '@/domain/bpmn/bpmnDocument';

const MODEL = 'http://www.omg.org/spec/BPMN/20100524/MODEL';
const DIAGRAM = 'http://www.omg.org/spec/BPMN/20100524/DI';
const SHAPES = 'http://www.omg.org/spec/DD/20100524/DC';

export type ReadBpmnResult = { ok: true; document: BpmnDocument } | { ok: false; error: string };

// Elements are matched by namespace, so files work whatever prefix they use, such as bpmn: or none.
const modelChildren = (parent: Element) =>
  [...parent.children].filter((child) => child.namespaceURI === MODEL);
const attribute = (element: Element, name: string) => element.getAttribute(name) ?? '';

function readElement(element: Element, messageNames: ReadonlyMap<string, string>): BpmnElement {
  const definition = modelChildren(element).find((child) =>
    child.localName.endsWith('EventDefinition'),
  );
  return {
    id: attribute(element, 'id'),
    type: element.localName,
    name: attribute(element, 'name'),
    eventType: definition?.localName.replace('EventDefinition', ''),
    messageName: definition && messageNames.get(attribute(definition, 'messageRef')),
    timerDuration: definition
      ?.getElementsByTagNameNS(MODEL, 'timeDuration')[0]
      ?.textContent?.trim(),
    defaultFlowId: element.getAttribute('default') ?? undefined,
  };
}

function readFlow(flow: Element): BpmnFlow {
  const condition = modelChildren(flow).find((child) => child.localName === 'conditionExpression');
  return {
    id: attribute(flow, 'id'),
    sourceId: attribute(flow, 'sourceRef'),
    targetId: attribute(flow, 'targetRef'),
    condition: condition?.textContent?.trim() || undefined,
  };
}

function readBounds(xml: XMLDocument): Map<string, BpmnBounds> {
  return new Map(
    [...xml.getElementsByTagNameNS(DIAGRAM, 'BPMNShape')].flatMap((shape) => {
      const bounds = shape.getElementsByTagNameNS(SHAPES, 'Bounds')[0];
      if (!bounds) {
        return [];
      }
      const read = (name: string) => Number(bounds.getAttribute(name));
      const box = { x: read('x'), y: read('y'), width: read('width'), height: read('height') };
      return [[attribute(shape, 'bpmnElement'), box] as const];
    }),
  );
}

/** Reads the first process in a .bpmn file, with its flows and diagram shapes, into plain objects. */
export function readBpmnXml(text: string): ReadBpmnResult {
  const xml = new DOMParser().parseFromString(text, 'application/xml');
  if (xml.getElementsByTagName('parsererror').length > 0) {
    return { ok: false, error: "It isn't valid XML." };
  }
  const process = xml.getElementsByTagNameNS(MODEL, 'process')[0];
  if (!process) {
    return { ok: false, error: "It doesn't contain a BPMN process." };
  }

  const messageNames = new Map(
    [...xml.getElementsByTagNameNS(MODEL, 'message')].map((message) => [
      attribute(message, 'id'),
      attribute(message, 'name'),
    ]),
  );
  const children = modelChildren(process);
  return {
    ok: true,
    document: {
      name: attribute(process, 'name'),
      elements: children
        .filter((child) => child.localName !== 'sequenceFlow')
        .map((child) => readElement(child, messageNames)),
      flows: children.filter((child) => child.localName === 'sequenceFlow').map(readFlow),
      bounds: readBounds(xml),
    },
  };
}
