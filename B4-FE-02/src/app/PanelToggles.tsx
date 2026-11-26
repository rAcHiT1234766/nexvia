import { PanelBottom, PanelLeft, PanelRight } from 'lucide-react';

import { IconButton } from '@/components/IconButton';
import { useLayoutStore } from '@/store/useLayoutStore';

const panelToggles = [
  { panel: 'palette', label: 'Blocks panel', icon: PanelLeft },
  { panel: 'bottom', label: 'Bottom panel', icon: PanelBottom },
  { panel: 'inspector', label: 'Inspector', icon: PanelRight },
] as const;

export function PanelToggles() {
  const openPanels = useLayoutStore((state) => state.openPanels);
  const togglePanel = useLayoutStore((state) => state.togglePanel);

  return (
    <div role="group" aria-label="Panels" className="flex items-center">
      {panelToggles.map(({ panel, label, icon }) => (
        <IconButton
          key={panel}
          label={label}
          icon={icon}
          aria-pressed={openPanels[panel]}
          onClick={() => togglePanel(panel)}
        />
      ))}
    </div>
  );
}
