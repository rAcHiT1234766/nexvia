import { Play } from 'lucide-react';

import { buttonClassName } from '@/components/buttonClassName';
import { TextAreaField } from '@/features/inspector/fields/TextAreaField';
import { selectMockEventText } from '@/store/simulationSlice';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { parseMockEvent } from './mockEvent';
import { TestCaseList } from './TestCaseList';
import { useStartSimulation } from './useStartSimulation';

export function MockEventEditor() {
  const text = useWorkflowStore(selectMockEventText);
  const hasDraft = useWorkflowStore((state) => state.mockEventDraft !== null);
  const setMockEventDraft = useWorkflowStore((state) => state.setMockEventDraft);
  const { blockedReason, startSimulation } = useStartSimulation();
  const event = parseMockEvent(text);
  const invalidEventReason = event.ok ? undefined : 'Fix the mock event first.';
  const runBlockedReason = invalidEventReason ?? blockedReason;

  return (
    <div className="flex gap-6 p-3">
      <div className="min-w-0 flex-1">
        <TextAreaField
          label="Mock event"
          hint="The data the trigger receives, as JSON. It starts as the trigger's sample payload."
          value={text}
          error={event.ok ? undefined : `This isn't valid JSON: ${event.error}`}
          onChange={setMockEventDraft}
          isCode
        />
      </div>
      <div className="w-60 shrink-0 space-y-3 pt-5">
        <p className="text-xs text-neutral-600">
          Nothing is sent for real: actions answer with their mock responses, and delays pass in an
          instant on a simulated clock.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-disabled={runBlockedReason !== undefined}
            title={runBlockedReason}
            onClick={startSimulation}
            className={buttonClassName('primary')}
          >
            <Play className="size-4" aria-hidden />
            Run simulation
          </button>
          {hasDraft && (
            <button
              type="button"
              onClick={() => setMockEventDraft(null)}
              className={buttonClassName('secondary')}
            >
              Use sample payload
            </button>
          )}
        </div>
      </div>
      <TestCaseList event={text} saveBlockedReason={invalidEventReason} />
    </div>
  );
}
