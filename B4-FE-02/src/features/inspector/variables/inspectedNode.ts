import { createContext, useContext } from 'react';

// The node whose settings are open, so any field deep in a form can list that node's variables.
export const InspectedNodeContext = createContext<string | null>(null);

export function useInspectedNodeId(): string {
  const nodeId = useContext(InspectedNodeContext);
  if (nodeId === null) {
    throw new Error('Variable fields must be rendered inside the node inspector.');
  }
  return nodeId;
}
