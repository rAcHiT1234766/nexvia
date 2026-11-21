// Keys that can appear in a {{template.path}}. Others (with spaces, dots or dashes) can't be
// referenced, so they aren't offered.
const PATH_SEGMENT = /^\w+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function childEntries(value: unknown): [string, unknown][] {
  if (Array.isArray(value)) {
    return value.length > 0 ? [['0', value[0]]] : [];
  }
  return isRecord(value) ? Object.entries(value) : [];
}

/**
 * Every referenceable dot path inside a JSON value, parents before children. Arrays contribute
 * their first item only (`items.0.sku`), which is enough to show the shape of the data.
 */
export function listPaths(value: unknown, prefix = ''): string[] {
  return childEntries(value)
    .filter(([key]) => PATH_SEGMENT.test(key))
    .flatMap(([key, child]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return [path, ...listPaths(child, path)];
    });
}
