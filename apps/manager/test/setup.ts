import '@testing-library/jest-dom/vitest'

class TestResizeObserver implements ResizeObserver {
  private readonly targets = new Set<Element>()

  disconnect(): void {
    this.targets.clear()
  }

  observe(target: Element): void {
    this.targets.add(target)
  }

  unobserve(target: Element): void {
    this.targets.delete(target)
  }
}

globalThis.ResizeObserver = TestResizeObserver

Element.prototype.getAnimations = function getAnimations(): Animation[] {
  return []
}

// jsdom has no matchMedia. Tests can override this light default with vi.stubGlobal.
Object.defineProperty(window, 'matchMedia', {
  configurable: true,
  value: (media: string) => Object.assign(new EventTarget(), { matches: false, media }),
  writable: true
})
