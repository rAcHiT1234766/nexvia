import { formatCount } from './formatCount';

const units = [
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
  ['second', 1000],
] as const;

/** A length of time in its two largest units, such as "3 days" or "1 hour 30 minutes". */
export function formatDuration(ms: number): string {
  const parts: string[] = [];
  let rest = ms;
  for (const [unit, size] of units) {
    const count = Math.floor(rest / size);
    rest -= count * size;
    if (count > 0) {
      parts.push(formatCount(count, unit));
    }
  }
  return parts.slice(0, 2).join(' ') || '0 seconds';
}
