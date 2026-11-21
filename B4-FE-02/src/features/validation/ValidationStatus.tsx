import { CircleAlert, CircleCheck, TriangleAlert, type LucideIcon } from 'lucide-react';

import { Badge, type BadgeTone } from '@/components/Badge';
import { formatCount } from '@/lib/formatCount';

import { useValidation } from './validationContext';

function describeStatus(
  errorCount: number,
  warningCount: number,
): { text: string; icon: LucideIcon; tone: BadgeTone } {
  if (errorCount > 0) {
    const warnings = warningCount > 0 ? `, ${formatCount(warningCount, 'warning')}` : '';
    return {
      text: `${formatCount(errorCount, 'error')}${warnings}`,
      icon: CircleAlert,
      tone: 'danger',
    };
  }
  if (warningCount > 0) {
    return {
      text: formatCount(warningCount, 'warning'),
      icon: TriangleAlert,
      tone: 'warning',
    };
  }
  return { text: 'Valid', icon: CircleCheck, tone: 'success' };
}

export function ValidationStatus() {
  const { errorCount, warningCount } = useValidation();
  const { text, icon, tone } = describeStatus(errorCount, warningCount);

  // A status role, so screen readers announce the change when a problem appears or is fixed.
  return (
    <Badge role="status" tone={tone} icon={icon}>
      {text}
    </Badge>
  );
}
