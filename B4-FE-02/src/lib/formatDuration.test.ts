import { formatDuration } from './formatDuration';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('formatDuration', () => {
  it('uses the largest units that fit', () => {
    expect(formatDuration(3 * DAY)).toBe('3 days');
    expect(formatDuration(HOUR + 30 * MINUTE)).toBe('1 hour 30 minutes');
    expect(formatDuration(45_000)).toBe('45 seconds');
  });

  it('keeps only the two largest units', () => {
    expect(formatDuration(DAY + 2 * HOUR + 3 * MINUTE)).toBe('1 day 2 hours');
  });

  it('describes no time at all', () => {
    expect(formatDuration(0)).toBe('0 seconds');
  });
});
