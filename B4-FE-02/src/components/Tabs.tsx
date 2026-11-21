import { clsx } from 'clsx';
import { useId, type ReactNode } from 'react';

interface Tab<TId extends string> {
  id: TId;
  label: string;
}

interface TabsProps<TId extends string> {
  label: string;
  tabs: readonly Tab<TId>[];
  activeTab: TId;
  onSelect: (id: TId) => void;
  panelClassName?: string;
  // The active tab's content. Only that tab is rendered.
  children: ReactNode;
}

export function Tabs<TId extends string>({
  label,
  tabs,
  activeTab,
  onSelect,
  panelClassName,
  children,
}: TabsProps<TId>) {
  const baseId = useId();

  return (
    <>
      <div
        role="tablist"
        aria-label={label}
        className="flex gap-1 border-b border-neutral-200 px-2"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${baseId}-${tab.id}-tab`}
            aria-selected={tab.id === activeTab}
            aria-controls={tab.id === activeTab ? `${baseId}-panel` : undefined}
            onClick={() => onSelect(tab.id)}
            className={clsx(
              '-mb-px border-b-2 px-3 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-accent-500',
              tab.id === activeTab
                ? 'border-accent-600 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-800',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-${activeTab}-tab`}
        className={panelClassName}
      >
        {children}
      </div>
    </>
  );
}
