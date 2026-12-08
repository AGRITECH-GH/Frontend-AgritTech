import "@testing-library/jest-dom";

// jsdom has no matchMedia; motionConfig reads it at import time.
if (!window.matchMedia) {
    window.matchMedia = (query) => ({
        matches: false,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
    });
}

// jsdom has no layout, so it leaves scrollIntoView out.
if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = vi.fn();
}
