import '@testing-library/jest-dom';

// jsdom has no ResizeObserver, and React Flow relies on it to measure nodes.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverStub;

// jsdom doesn't lay anything out, so there is nothing to scroll.
if (typeof Element !== 'undefined') {
  Element.prototype.scrollIntoView = function scrollIntoView() {};
}

// jsdom has no modal dialogs either. Opening one just marks it open, and closing an open one
// fires the close event the app listens for. Domain tests run without a DOM, so there's nothing to patch.
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.open) {
      return;
    }
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}
