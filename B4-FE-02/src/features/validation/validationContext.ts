import { createContext, useContext } from 'react';

import type { ValidationResult } from '@/domain/validation/validateWorkflow';

// Validated once by ValidationProvider and shared, so nodes and panels don't each repeat the work.
export const ValidationContext = createContext<ValidationResult | null>(null);

export function useValidation(): ValidationResult {
  const result = useContext(ValidationContext);
  if (result === null) {
    throw new Error('useValidation must be used inside ValidationProvider.');
  }
  return result;
}
