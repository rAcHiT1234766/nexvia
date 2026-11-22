import { parseJson, type JsonParseResult } from '@/lib/json';

// A blank event means "no data", like a blank sample payload.
export function parseMockEvent(text: string): JsonParseResult {
  return text.trim() === '' ? { ok: true, value: {} } : parseJson(text);
}
