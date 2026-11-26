// Keys that can appear in a {{template.path}}. Others (with spaces, dots or dashes) can't be
// referenced, so they aren't offered.
const PATH_SEGMENT = /^\w+$/;

export function isRecord(value: unknown): value is Record<string, unknown> {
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

/** The value at a dot path such as `order.items.0.sku`, or undefined when any part is missing. */
export function readPath(value: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((current, key) => {
    if (Array.isArray(current)) {
      return current[Number(key)];
    }
    // hasOwn keeps keys like "constructor" from finding built-in properties.
    return isRecord(current) && Object.hasOwn(current, key) ? current[key] : undefined;
  }, value);
}

/** A path such as ['nodes', 2, 'config', 'url'] written as `nodes[2].config.url`. */
export function formatPath(path: readonly PropertyKey[]): string {
  return path
    .map((key, index) =>
      typeof key === 'number' ? `[${key}]` : `${index > 0 ? '.' : ''}${String(key)}`,
    )
    .join('');
}
