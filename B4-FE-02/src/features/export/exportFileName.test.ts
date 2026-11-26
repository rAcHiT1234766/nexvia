import { exportFileName } from './exportFileName';

describe('exportFileName', () => {
  it('turns the workflow name into a lower-case file name', () => {
    expect(exportFileName('Invoice approval (v2)')).toBe('invoice-approval-v2.json');
  });

  it('falls back to a generic name when nothing usable is left', () => {
    expect(exportFileName('  ✨  ')).toBe('workflow.json');
  });
});
