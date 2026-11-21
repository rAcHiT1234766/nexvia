import { clsx } from 'clsx';
import { CircleAlert, CircleCheck, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useId } from 'react';

import type { Severity, ValidationIssue } from '@/domain/validation/issues';
import { useRevealNodes } from '@/features/canvas/useRevealNodes';

import { useValidation } from './validationContext';

// Shape and colour both differ, so severity doesn't rely on colour alone.
const severityDisplay = {
  error: { label: 'Error', icon: CircleAlert, className: 'text-red-600' },
  warning: { label: 'Warning', icon: TriangleAlert, className: 'text-amber-600' },
} as const satisfies Record<Severity, { label: string; icon: LucideIcon; className: string }>;

const rowClassName = 'flex w-full items-start gap-2 px-4 py-1.5 text-left text-sm text-slate-800';

interface ProblemRowProps {
  issue: ValidationIssue;
  onReveal: (nodeIds: string[]) => void;
}

function ProblemRow({ issue, onReveal }: ProblemRowProps) {
  const { label, icon: Icon, className } = severityDisplay[issue.severity];
  const content = (
    <>
      <Icon className={clsx('mt-0.5 size-4 shrink-0', className)} aria-hidden />
      <span>
        <span className="sr-only">{label}: </span>
        {issue.message}
      </span>
    </>
  );

  // Problems about the whole workflow, like a missing trigger, have no step to show.
  return (
    <li>
      {issue.nodeIds.length > 0 ? (
        <button
          type="button"
          onClick={() => onReveal(issue.nodeIds)}
          className={clsx(rowClassName, 'hover:bg-slate-50 focus-visible:bg-slate-50')}
        >
          {content}
        </button>
      ) : (
        <div className={rowClassName}>{content}</div>
      )}
    </li>
  );
}

export function ProblemsPanel() {
  const { issues } = useValidation();
  const revealNodes = useRevealNodes();
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex h-44 shrink-0 flex-col border-t border-slate-200 bg-white"
    >
      <h2
        id={headingId}
        className="border-b border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
      >
        Problems ({issues.length})
      </h2>
      {issues.length === 0 ? (
        <p className="flex items-center gap-2 px-4 py-3 text-sm text-slate-600">
          <CircleCheck className="size-4 text-emerald-600" aria-hidden />
          No problems found.
        </p>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto py-1">
          {issues.map((issue, index) => (
            <ProblemRow key={`${issue.code}-${index}`} issue={issue} onReveal={revealNodes} />
          ))}
        </ul>
      )}
    </section>
  );
}
