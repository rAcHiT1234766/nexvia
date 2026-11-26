import type { ReactNode } from 'react';

interface PanelHeaderProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  actions?: ReactNode;
}

export function PanelHeader({ title, description, icon, actions }: PanelHeaderProps) {
  return (
    <header className="flex items-start gap-3 border-b border-neutral-200 px-4 py-3">
      {icon}
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-semibold text-neutral-900">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-neutral-600">{description}</p>}
      </div>
      {actions && <div className="-my-1 flex shrink-0 items-center gap-0.5">{actions}</div>}
    </header>
  );
}
