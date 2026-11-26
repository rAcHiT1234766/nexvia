export type JsonParseResult = { ok: true; value: unknown } | { ok: false; error: string };

export function formatJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export function parseJson(text: string): JsonParseResult {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

// For data that is only useful when it's valid, like a sample payload offered as variables.
export function tryParseJson(text: string): unknown {
  const result = parseJson(text);
  return result.ok ? result.value : undefined;
}
