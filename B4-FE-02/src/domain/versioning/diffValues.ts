import { formatPath, isRecord } from '../paths';

/** One changed setting. `before` is undefined when it was added, `after` when it was removed. */
export interface FieldChange {
  path: string;
  before: unknown;
  after: unknown;
}

type Path = (string | number)[];

function hasIds(items: unknown[]): items is { id: string }[] {
  return items.every((item) => isRecord(item) && typeof item.id === 'string');
}

// Lists of items with ids, such as condition rules, are matched by id, so removing the first
// rule reads as one removal rather than a change to every rule after it.
function diffLists(before: unknown[], after: unknown[], path: Path): FieldChange[] {
  if (!hasIds(before) || !hasIds(after)) {
    const length = Math.max(before.length, after.length);
    return Array.from({ length }, (_, index) =>
      diffValues(before[index], after[index], [...path, index]),
    ).flat();
  }

  const afterIds = new Set(after.map((item) => item.id));
  const removed = before.flatMap((item, index) =>
    afterIds.has(item.id)
      ? []
      : [{ path: formatPath([...path, index]), before: item, after: undefined }],
  );
  const addedOrChanged = after.flatMap((item, index) => {
    const previous = before.find((candidate) => candidate.id === item.id);
    return previous
      ? diffValues(previous, item, [...path, index])
      : [{ path: formatPath([...path, index]), before: undefined, after: item }];
  });
  return [...removed, ...addedOrChanged];
}

/**
 * Every setting that differs between two JSON-like values, as paths such as `rules[0].value`.
 * Objects and lists are compared item by item; anything else is compared as a whole.
 */
export function diffValues(before: unknown, after: unknown, path: Path = []): FieldChange[] {
  if (Array.isArray(before) && Array.isArray(after)) {
    return diffLists(before, after, path);
  }
  if (isRecord(before) && isRecord(after)) {
    const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
    return [...keys].flatMap((key) => diffValues(before[key], after[key], [...path, key]));
  }
  return Object.is(before, after) ? [] : [{ path: formatPath(path), before, after }];
}
