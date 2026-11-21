import { clsx } from 'clsx';
import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react';

import { formatCount } from '@/lib/formatCount';

import { useValidation } from './validationContext';

function describeStatus(errorCount: number, warningCount: number) {
  if (errorCount > 0) {
    const warnings = warningCount > 0 ? `, ${formatCount(warningCount, 'warning')}` : '';
    return {
      text: `${formatCount(errorCount, 'error')}${warnings}`,
      icon: CircleAlert,
      className: 'bg-danger-50 text-danger-700',
    };
  }
  if (warningCount > 0) {
    return {
      text: formatCount(warningCount, 'warning'),
      icon: TriangleAlert,
      className: 'bg-warning-50 text-warning-800',
    };
  }
  return { text: 'Valid', icon: CircleCheck, className: 'bg-success-50 text-success-700' };
}

export function ValidationStatus() {
  const { errorCount, warningCount } = useValidation();
  const { text, icon: Icon, className } = describeStatus(errorCount, warningCount);

  // A status role, so screen readers announce the change when a problem appears or is fixed.
  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {text}
    </span>
  );
}
