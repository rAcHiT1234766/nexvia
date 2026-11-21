interface Size {
  width: number;
  height: number;
}

interface Rect extends Size {
  top: number;
  left: number;
}

const GAP = 6;
const VIEWPORT_MARGIN = 8;

/**
 * Places a tooltip centred below its anchor, or above it when there's no room below, and keeps
 * it inside the viewport.
 */
export function placeTooltip(
  anchor: Rect,
  tooltip: Size,
  viewport: Size,
): { top: number; left: number } {
  const below = anchor.top + anchor.height + GAP;
  const fitsBelow = below + tooltip.height <= viewport.height - VIEWPORT_MARGIN;
  const centred = anchor.left + anchor.width / 2 - tooltip.width / 2;
  const rightmost = viewport.width - VIEWPORT_MARGIN - tooltip.width;

  return {
    top: fitsBelow ? below : anchor.top - GAP - tooltip.height,
    left: Math.max(VIEWPORT_MARGIN, Math.min(centred, rightmost)),
  };
}
