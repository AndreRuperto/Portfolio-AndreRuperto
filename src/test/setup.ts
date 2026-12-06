import "@testing-library/jest-dom/vitest";

// jsdom não tem IntersectionObserver (usado pelo ScrollReveal): um dublê que mostra tudo na hora.
class IntersectionObserverFalso {
  constructor(private callback: IntersectionObserverCallback) {}
  observe(alvo: Element) {
    this.callback([{ isIntersecting: true, target: alvo } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}
globalThis.IntersectionObserver ??= IntersectionObserverFalso as unknown as typeof IntersectionObserver;
