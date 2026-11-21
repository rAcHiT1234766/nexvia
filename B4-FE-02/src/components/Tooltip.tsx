import { useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { placeTooltip } from './placeTooltip';

// Unlike the browser's title tooltip, this one also shows on keyboard focus.
export function useTooltip() {
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const hide = () => setAnchor(null);

  const triggerProps = {
    onPointerEnter: (event: { currentTarget: Element }) =>
      setAnchor(event.currentTarget.getBoundingClientRect()),
    onPointerLeave: hide,
    // Only keyboard focus: a click focuses the button too, and the pointer already shows it.
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (event.currentTarget.matches(':focus-visible')) {
        setAnchor(event.currentTarget.getBoundingClientRect());
      }
    },
    onBlur: hide,
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        hide();
      }
    },
  };
  return { anchor, triggerProps };
}

interface TooltipProps {
  anchor: DOMRect | null;
  children: ReactNode;
}

// Drawn on the page body, so panels that scroll can't clip it.
export function Tooltip({ anchor, children }: TooltipProps) {
  if (!anchor || !children) {
    return null;
  }
  // Placed once it's in the page and its size is known, before the browser paints it.
  const placeRef = (tooltip: HTMLElement | null) => {
    if (tooltip) {
      const size = tooltip.getBoundingClientRect();
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const { top, left } = placeTooltip(anchor, size, viewport);
      tooltip.style.top = `${top}px`;
      tooltip.style.left = `${left}px`;
    }
  };

  return createPortal(
    <span
      ref={placeRef}
      role="tooltip"
      className="pointer-events-none fixed top-0 left-0 z-50 max-w-xs rounded-md bg-neutral-900 px-2 py-1 text-xs font-medium text-white shadow-md transition-opacity duration-150 starting:opacity-0"
    >
      {children}
    </span>,
    document.body,
  );
}
