import { customAlphabet } from 'nanoid';

// Lowercase letters and digits only, so ids stay valid inside {{steps.<id>.field}} templates.
const randomSuffix = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyz', 8);

export function createId(prefix: string): string {
  return `${prefix}_${randomSuffix()}`;
}
