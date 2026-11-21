import { clsx } from 'clsx';
import { useId, type ComponentType } from 'react';

import { HistoryPanel } from '@/features/history/HistoryPanel';
import { SimulationPanel } from '@/features/simulation/SimulationPanel';
import { useSimulationPlayer } from '@/features/simulation/useSimulationPlayer';
import { ProblemsPanel } from '@/features/validation/ProblemsPanel';
import { useValidation } from '@/features/validation/validationContext';
import { useBottomPanelStore, type BottomPanelTab } from '@/store/useBottomPanelStore';
import { useWorkflowStore } from '@/store/useWorkflowStore';

const panels: Record<BottomPanelTab, ComponentType> = {
  problems: ProblemsPanel,
  simulation: SimulationPanel,
  history: HistoryPanel,
};

export function BottomPanel() {
  const activeTab = useBottomPanelStore((state) => state.activeTab);
  const showTab = useBottomPanelStore((state) => state.showTab);
  const { issues } = useValidation();
  const versionCount = useWorkflowStore(
    (state) => state.versionsByWorkflowId[state.meta.id]?.length ?? 0,
  );
  const baseId = useId();
  // Here rather than in the Simulation tab, so a run keeps playing while another tab is open.
  useSimulationPlayer();

  const tabs = [
    { id: 'problems', label: `Problems (${issues.length})` },
    { id: 'simulation', label: 'Simulation' },
    { id: 'history', label: `History (${versionCount})` },
  ] as const;
  const ActivePanel = panels[activeTab];

  return (
    <section
      aria-label="Problems, simulation and history"
      className="flex h-56 shrink-0 flex-col border-t border-slate-200 bg-white"
    >
      <div role="tablist" className="flex gap-1 border-b border-slate-200 px-2">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${baseId}-${id}-tab`}
            aria-selected={id === activeTab}
            aria-controls={id === activeTab ? `${baseId}-panel` : undefined}
            onClick={() => showTab(id)}
            className={clsx(
              '-mb-px border-b-2 px-3 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-sky-500',
              id === activeTab
                ? 'border-sky-600 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-${activeTab}-tab`}
        className="min-h-0 flex-1 overflow-y-auto"
      >
        <ActivePanel />
      </div>
    </section>
  );
}
