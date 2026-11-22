/**
 * @jest-environment jsdom
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

import { useFocusAfterRemoval } from './useFocusAfterRemoval';

// Tags removed by their own buttons, or all at once by Clear, which stands in for a removal made
// somewhere else, such as an undo.
function TagList() {
  const [tags, setTags] = useState(['First', 'Second']);
  const { fallbackRef, expectRemoval } = useFocusAfterRemoval<HTMLButtonElement>();

  return (
    <>
      {tags.map((tag) => (
        <button
          key={tag}
          onClick={() => {
            expectRemoval();
            setTags(tags.filter((other) => other !== tag));
          }}
        >
          Remove {tag}
        </button>
      ))}
      <button ref={fallbackRef}>Add a tag</button>
      <button onClick={() => setTags([])}>Clear</button>
    </>
  );
}

const button = (name: string) => screen.getByRole('button', { name });

it('moves focus to the fallback once the focused control is removed', () => {
  render(<TagList />);
  button('Remove First').focus();

  fireEvent.click(button('Remove First'));

  expect(button('Add a tag')).toHaveFocus();
});

it('leaves focus where it is when the removal did not take it away', () => {
  render(<TagList />);
  button('Clear').focus();

  fireEvent.click(button('Remove First'));

  expect(button('Clear')).toHaveFocus();
});

it("doesn't take focus for a removal it wasn't told about", () => {
  render(<TagList />);
  button('Remove Second').focus();

  fireEvent.click(button('Clear'));

  expect(document.body).toHaveFocus();
});
