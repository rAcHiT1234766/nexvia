import { useLayoutEffect, useRef } from 'react';

// Removing the control that has focus, such as a row's delete button, drops focus to the page
// itself, so a keyboard or screen reader user loses their place. Call `expectRemoval` just before
// removing something: once that has rendered, focus moves to the fallback if it was lost. This
// runs after the render rather than before the removal because a confirmation dialog hands focus
// back to the button that opened it as it closes.
export function useFocusAfterRemoval<TElement extends HTMLElement>() {
  const fallbackRef = useRef<TElement>(null);
  const isRemoving = useRef(false);

  useLayoutEffect(() => {
    if (isRemoving.current && document.activeElement === document.body) {
      fallbackRef.current?.focus();
    }
    isRemoving.current = false;
  });

  return {
    fallbackRef,
    expectRemoval: () => {
      isRemoving.current = true;
    },
  };
}
