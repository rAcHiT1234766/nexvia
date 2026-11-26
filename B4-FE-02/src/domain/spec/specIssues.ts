import type { z } from 'zod';

import { formatPath } from '../paths';

/** One line per problem, each starting with where it is in the file. */
export function formatSpecIssues(error: z.ZodError): string[] {
  return error.issues.map(({ path, message }) =>
    path.length > 0 ? `${formatPath(path)}: ${message}` : message,
  );
}
