import { create } from 'zustand';

export type BottomPanelTab = 'problems' | 'simulation' | 'history';

interface BottomPanelStore {
  activeTab: BottomPanelTab;
  showTab: (tab: BottomPanelTab) => void;
}

// Kept apart from the workflow store, since the open tab isn't part of the workflow. The top
// bar uses it to bring the Simulation tab forward when a run starts.
export const useBottomPanelStore = create<BottomPanelStore>()((set) => ({
  activeTab: 'problems',
  showTab: (activeTab) => set({ activeTab }),
}));
