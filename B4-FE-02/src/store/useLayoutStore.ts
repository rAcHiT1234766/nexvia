import { create } from 'zustand';

export type BottomPanelTab = 'problems' | 'simulation' | 'history';
export type CollapsiblePanel = 'palette' | 'inspector' | 'bottom';

interface LayoutStore {
  activeTab: BottomPanelTab;
  openPanels: Record<CollapsiblePanel, boolean>;
  showTab: (tab: BottomPanelTab) => void;
  togglePanel: (panel: CollapsiblePanel) => void;
}

// Kept apart from the workflow store, since the layout isn't part of the workflow.
export const useLayoutStore = create<LayoutStore>()((set) => ({
  activeTab: 'problems',
  openPanels: { palette: true, inspector: true, bottom: true },
  // Opens the bottom panel too, so a tab brought forward, such as Simulation, can be seen.
  showTab: (activeTab) =>
    set((state) => ({ activeTab, openPanels: { ...state.openPanels, bottom: true } })),
  togglePanel: (panel) =>
    set((state) => ({ openPanels: { ...state.openPanels, [panel]: !state.openPanels[panel] } })),
}));
