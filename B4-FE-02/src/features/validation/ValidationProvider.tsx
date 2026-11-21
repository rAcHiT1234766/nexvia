import type { ReactNode } from 'react';

import { useWorkflowValidation } from './useWorkflowValidation';
import { ValidationContext } from './validationContext';

export function ValidationProvider({ children }: { children: ReactNode }) {
  const result = useWorkflowValidation();
  return <ValidationContext value={result}>{children}</ValidationContext>;
}
