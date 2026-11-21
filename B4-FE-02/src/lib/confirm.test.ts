import { answerConfirmation, confirmAction, useConfirmStore } from './confirm';

const question = { title: 'Delete it?', message: 'It goes for good.', confirmLabel: 'Delete' };

beforeEach(() => {
  useConfirmStore.setState({ pending: null });
});

describe('confirmAction', () => {
  it('shows the question until it is answered', async () => {
    const answer = confirmAction(question);
    expect(useConfirmStore.getState().pending).toMatchObject(question);

    answerConfirmation(true);

    await expect(answer).resolves.toBe(true);
    expect(useConfirmStore.getState().pending).toBeNull();
  });

  it('resolves false when cancelled', async () => {
    const answer = confirmAction(question);

    answerConfirmation(false);

    await expect(answer).resolves.toBe(false);
  });

  it('cancels an unanswered question when a new one is asked', async () => {
    const first = confirmAction(question);
    const second = confirmAction({ ...question, title: 'Replace it?' });

    await expect(first).resolves.toBe(false);
    expect(useConfirmStore.getState().pending?.title).toBe('Replace it?');
    answerConfirmation(true);
    await expect(second).resolves.toBe(true);
  });
});
