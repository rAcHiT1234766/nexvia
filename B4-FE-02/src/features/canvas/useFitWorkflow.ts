import { useReactFlow, type FitViewOptions } from '@xyflow/react';

// Without a zoom cap, fitting a single node zooms the canvas right in on it.
export const fitViewOptions: FitViewOptions = { maxZoom: 1 };

export function useFitWorkflow() {
  const { fitView } = useReactFlow();

  return () => void fitView(fitViewOptions);
}
