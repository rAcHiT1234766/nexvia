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
