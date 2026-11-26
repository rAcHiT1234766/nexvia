import { useId, type ReactNode } from 'react';

interface FormSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function FormSection({ title, description, children }: FormSectionProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="space-y-3 border-t border-neutral-200 pt-4">
      <div>
        <h3
          id={headingId}
          className="text-xs font-semibold tracking-wide text-neutral-500 uppercase"
        >
          {title}
        </h3>
        {description && <p className="text-xs text-neutral-500">{description}</p>}
      </div>
      {children}
    </section>
  );
}
