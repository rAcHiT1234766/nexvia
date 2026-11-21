import { useLayoutStore } from './useLayoutStore';

const layout = () => useLayoutStore.getState();

beforeEach(() => {
  useLayoutStore.setState(useLayoutStore.getInitialState(), true);
});

describe('useLayoutStore', () => {
  it('opens and closes one panel at a time', () => {
    layout().togglePanel('inspector');

    expect(layout().openPanels).toEqual({ palette: true, inspector: false, bottom: true });

    layout().togglePanel('inspector');

    expect(layout().openPanels.inspector).toBe(true);
  });

  it('opens the bottom panel when a tab is brought forward', () => {
    layout().togglePanel('bottom');

    layout().showTab('simulation');

    expect(layout().activeTab).toBe('simulation');
    expect(layout().openPanels.bottom).toBe(true);
  });
});
