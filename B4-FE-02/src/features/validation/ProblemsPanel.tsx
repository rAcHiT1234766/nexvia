import { clsx } from 'clsx';
import { CircleAlert, CircleCheck, TriangleAlert, type LucideIcon } from 'lucide-react';

import { EmptyState } from '@/components/EmptyState';
import type { Severity, ValidationIssue } from '@/domain/validation/issues';
import { useRevealNodes } from '@/features/canvas/useRevealNodes';

import { useValidation } from './validationContext';

// Shape and colour both differ, so severity doesn't rely on colour alone.
const severityDisplay = {
  error: { label: 'Error', icon: CircleAlert, className: 'text-danger-600' },
  warning: { label: 'Warning', icon: TriangleAlert, className: 'text-warning-600' },
} as const satisfies Record<Severity, { label: string; icon: LucideIcon; className: string }>;

const rowClassName = 'flex w-full items-start gap-2 px-4 py-1.5 text-left text-sm text-neutral-800';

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
          className={clsx(rowClassName, 'hover:bg-neutral-50 focus-visible:-outline-offset-2')}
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

  if (issues.length === 0) {
    return (
      <EmptyState
        icon={CircleCheck}
        tone="success"
        title="No problems found"
        description="The workflow is ready to simulate and export."
      />
    );
  }
  return (
    <ul className="py-1">
      {issues.map((issue, index) => (
        <ProblemRow key={`${issue.code}-${index}`} issue={issue} onReveal={revealNodes} />
      ))}
    </ul>
  );
}
