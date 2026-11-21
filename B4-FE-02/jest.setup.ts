import '@testing-library/jest-dom';

// jsdom has no ResizeObserver, and React Flow relies on it to measure nodes.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverStub;
