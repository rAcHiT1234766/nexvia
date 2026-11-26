import { placeTooltip } from './placeTooltip';

const viewport = { width: 1000, height: 600 };
const tooltip = { width: 100, height: 24 };

describe('placeTooltip', () => {
  it('centres the tooltip below its anchor', () => {
    const anchor = { top: 10, left: 400, width: 40, height: 30 };

    expect(placeTooltip(anchor, tooltip, viewport)).toEqual({ top: 46, left: 370 });
  });

  it('flips above the anchor when there is no room below', () => {
    const anchor = { top: 560, left: 400, width: 40, height: 30 };

    expect(placeTooltip(anchor, tooltip, viewport).top).toBe(530);
  });

  it('keeps the tooltip inside the left and right edges', () => {
    const atLeftEdge = { top: 10, left: 0, width: 20, height: 20 };
    const atRightEdge = { top: 10, left: 980, width: 20, height: 20 };

    expect(placeTooltip(atLeftEdge, tooltip, viewport).left).toBe(8);
    expect(placeTooltip(atRightEdge, tooltip, viewport).left).toBe(892);
  });
});
