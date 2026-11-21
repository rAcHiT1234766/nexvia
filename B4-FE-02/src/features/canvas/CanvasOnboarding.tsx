import { Workflow } from 'lucide-react';

import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { sampleWorkflows } from '@/samples';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { nodeAppearance } from './nodeAppearance';
import { useLoadSample } from './useLoadSample';
import { useNodePlacement } from './useNodePlacement';

// Shown on a blank canvas. The layer around the card lets drags and drops through to the canvas.
export function CanvasOnboarding() {
  const isBlank = useWorkflowStore((state) => state.nodes.length === 0);
  const { addNodeAtViewportCenter } = useNodePlacement();
  const loadSample = useLoadSample();

  if (!isBlank) {
    return null;
  }
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6">
      <section
        aria-label="Get started"
        className="pointer-events-auto max-w-lg rounded-xl border border-neutral-200 bg-white shadow-md"
      >
        <EmptyState
          icon={Workflow}
          title="Drag a trigger here, or start from a sample"
          description="A trigger starts the workflow, by hand, on a schedule or when an event arrives. Then add steps after it from the Blocks panel."
        >
          <Button
            variant="primary"
            icon={nodeAppearance.trigger.icon}
            onClick={() => addNodeAtViewportCenter('trigger')}
          >
            Add a trigger
          </Button>
          {sampleWorkflows.map((sample) => (
            <Button key={sample.id} onClick={() => void loadSample(sample)}>
              {sample.name}
            </Button>
          ))}
        </EmptyState>
      </section>
    </div>
  );
}
