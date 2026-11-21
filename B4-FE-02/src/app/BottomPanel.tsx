import { clsx } from 'clsx';
import type { ComponentType } from 'react';

import { PanelErrorBoundary } from '@/components/PanelErrorBoundary';
import { Tabs } from '@/components/Tabs';
import { HistoryPanel } from '@/features/history/HistoryPanel';
import { SimulationPanel } from '@/features/simulation/SimulationPanel';
import { useSimulationPlayer } from '@/features/simulation/useSimulationPlayer';
import { ProblemsPanel } from '@/features/validation/ProblemsPanel';
import { useValidation } from '@/features/validation/validationContext';
import { useLayoutStore, type BottomPanelTab } from '@/store/useLayoutStore';
import { useWorkflowStore } from '@/store/useWorkflowStore';

const panels: Record<BottomPanelTab, ComponentType> = {
  problems: ProblemsPanel,
  simulation: SimulationPanel,
  history: HistoryPanel,
};

export function BottomPanel() {
  const activeTab = useLayoutStore((state) => state.activeTab);
  const isOpen = useLayoutStore((state) => state.openPanels.bottom);
  const showTab = useLayoutStore((state) => state.showTab);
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
      className={clsx(
        'flex shrink-0 flex-col border-t border-neutral-200 bg-white',
        isOpen && 'h-56 tall:h-72',
      )}
    >
      <Tabs
        label="Workflow panels"
        tabs={tabs}
        activeTab={activeTab}
        onSelect={showTab}
        // Collapsed, only the tabs show, and choosing one opens the panel again.
        panelClassName={isOpen ? 'min-h-0 flex-1 overflow-y-auto' : 'hidden'}
      >
        {isOpen && (
          // Keyed by tab, so a tab that failed gets a fresh start when it is chosen again.
          <PanelErrorBoundary key={activeTab}>
            <ActivePanel />
          </PanelErrorBoundary>
        )}
      </Tabs>
    </section>
  );
}
