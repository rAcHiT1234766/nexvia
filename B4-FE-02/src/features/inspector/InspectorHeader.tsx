import type { ReactNode } from 'react';

interface InspectorHeaderProps {
  title: string;
  description: string;
  icon?: ReactNode;
}

export function InspectorHeader({ title, description, icon }: InspectorHeaderProps) {
  return (
    <header className="flex items-start gap-3 border-b border-neutral-200 px-4 py-3">
      {icon}
      <div>
        <h2 className="text-sm font-semibold text-neutral-900">{title}</h2>
        <p className="text-xs text-neutral-500">{description}</p>
      </div>
    </header>
  );
}
