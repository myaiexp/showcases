// IntersectionObserver stand-in for view tests: the test says which elements are in range

const inRange = new Set<Element>();
let observers: FakeObserver[] = [];

/** Reports like a browser's observer: once when observing starts, then only on a change. */
export class FakeObserver {
  readonly observed = new Set<Element>();
  readonly #callback: (entries: IntersectionObserverEntry[]) => void;
  constructor(callback: (entries: IntersectionObserverEntry[]) => void) {
    this.#callback = callback;
    observers.push(this);
  }
  observe(el: Element): void {
    this.observed.add(el);
    setTimeout(() => this.report(el), 0);
  }
  unobserve(el: Element): void {
    this.observed.delete(el);
  }
  disconnect(): void {
    this.observed.clear();
  }
  report(el: Element): void {
    if (!this.observed.has(el)) return;
    this.#callback([{ target: el, isIntersecting: inRange.has(el) } as unknown as IntersectionObserverEntry]);
  }
}

export function resetObservers(): void {
  observers = [];
  inRange.clear();
}

/** Scrolls `el` into or out of range and tells every observer watching it. */
export function setInRange(el: Element, value: boolean): void {
  if (value) inRange.add(el);
  else inRange.delete(el);
  for (const o of observers) o.report(el);
}

/** Every element some observer still watches. */
export function watched(): Element[] {
  return observers.flatMap((o) => [...o.observed]);
}
