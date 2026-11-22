// A BPMN process read into plain objects, so mapping it to a workflow doesn't need an XML parser.

export interface BpmnElement {
  id: string;
  // The BPMN element's name, such as 'serviceTask' or 'exclusiveGateway'.
  type: string;
  name: string;
  // For events, the event definition inside, such as 'message' or 'timer'.
  eventType?: string;
  messageName?: string;
  timerDuration?: string;
  // For gateways, the flow taken when no condition matches.
  defaultFlowId?: string;
}

export interface BpmnFlow {
  id: string;
  sourceId: string;
  targetId: string;
  condition?: string;
}

export interface BpmnBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BpmnDocument {
  name: string;
  elements: BpmnElement[];
  flows: BpmnFlow[];
  // The diagram's shapes, by element id.
  bounds: ReadonlyMap<string, BpmnBounds>;
}
