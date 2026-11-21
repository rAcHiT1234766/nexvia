import type { ComponentType } from 'react';

import { Tabs } from '@/components/Tabs';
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
      className="flex h-56 shrink-0 flex-col border-t border-neutral-200 bg-white"
    >
      <Tabs
        label="Workflow panels"
        tabs={tabs}
        activeTab={activeTab}
        onSelect={showTab}
        panelClassName="min-h-0 flex-1 overflow-y-auto"
      >
        <ActivePanel />
      </Tabs>
    </section>
  );
}
