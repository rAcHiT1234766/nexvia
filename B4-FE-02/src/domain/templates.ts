// {{trigger.order.total}} or {{ steps.n_abc123.body.id }}
const TEMPLATE_PATTERN = /\{\{\s*([\w.]+)\s*\}\}/g;

export function fillTemplates(text: string, valueFor: (path: string) => string): string {
  return text.replace(TEMPLATE_PATTERN, (_match, path: string) => valueFor(path));
}

/** The paths inside every {{...}} in the text, such as `steps.n_abc123.body.id`. */
export function extractReferences(text: string): string[] {
  return [...text.matchAll(TEMPLATE_PATTERN)].flatMap(([, path]) => (path ? [path] : []));
}
