// @vitest-environment happy-dom
// Tests for the showcase stage's fill frame: fallback size, resize reports and release
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFillFrame } from './fill.ts';

class FakeObserver {
  static all: FakeObserver[] = [];
  targets: Element[] = [];
  private readonly callback: () => void;
  constructor(callback: () => void) {
    this.callback = callback;
    FakeObserver.all.push(this);
  }
  observe(el: Element): void {
    this.targets.push(el);
  }
  disconnect(): void {
    this.targets = [];
  }
  /** Reports to the callback as a browser would, only while something is observed. */
  report(): void {
    if (this.targets.length > 0) this.callback();
  }
}

let el: HTMLElement;
let root: HTMLElement;
let sheet: HTMLStyleElement;

function size(width: number, height: number): void {
  Object.defineProperty(el, 'clientWidth', { value: width, configurable: true });
  Object.defineProperty(el, 'clientHeight', { value: height, configurable: true });
}

/** Resizes `el` and reports it. */
function resize(width: number, height: number): void {
  size(width, height);
  for (const o of FakeObserver.all) o.report();
}

beforeEach(() => {
  FakeObserver.all = [];
  vi.stubGlobal('ResizeObserver', FakeObserver);
  // happy-dom computes an undeclared position as '', where browsers say 'static'.
  sheet = document.createElement('style');
  sheet.textContent = 'div { position: static } .placed { position: relative }';
  document.head.append(sheet);
  el = document.createElement('div');
  root = document.createElement('div');
  el.append(root);
  document.body.append(el);
  size(800, 450);
});
afterEach(() => {
  el.remove();
  sheet.remove();
  vi.unstubAllGlobals();
});

describe('initial size', () => {
  it("is the mount element's, in whole pixels", () => {
    size(800.7, 450.9);
    expect(createFillFrame(el, root)).toMatchObject({ width: 800, height: 450 });
  });

  it.each([
    [0, 0],
    [800, 0],
    [0, 450],
  ])('falls back to 560x320 when the element reports %ix%i', (w, h) => {
    size(w, h);
    expect(createFillFrame(el, root)).toMatchObject({ width: 560, height: 320 });
  });
});

describe('observe', () => {
  it('reports only a new, non-zero size', () => {
    const fill = createFillFrame(el, root);
    const onChange = vi.fn();
    fill.observe(onChange);
    expect(FakeObserver.all[0]!.targets).toEqual([el]);

    resize(800, 450); // the first report repeats the initial size
    resize(0, 0); // hidden
    resize(900, 0);
    resize(0, 500);
    expect(onChange).not.toHaveBeenCalled();
    expect(fill).toMatchObject({ width: 800, height: 450 });

    resize(900, 450);
    resize(900, 500);
    resize(900, 500);
    expect(onChange.mock.calls).toEqual([
      [900, 450],
      [900, 500],
    ]);
    expect(fill).toMatchObject({ width: 900, height: 500 });
  });

  it('reports the real size once an element that had none is laid out', () => {
    size(0, 0);
    const fill = createFillFrame(el, root);
    const onChange = vi.fn();
    fill.observe(onChange);
    resize(640, 360);
    expect(onChange.mock.calls).toEqual([[640, 360]]);
  });

  it('keeps the initial size where ResizeObserver does not exist', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const fill = createFillFrame(el, root);
    expect(() => fill.observe(vi.fn())).not.toThrow();
    expect(fill).toMatchObject({ width: 800, height: 450 });
  });
});

describe('position', () => {
  it('takes the root out of flow, inside the mount element', () => {
    createFillFrame(el, root);
    expect(root.style.position).toBe('absolute');
    expect(root.style.inset).toMatch(/^0(px)?$/);
    expect(el.style.position).toBe('relative');
  });

  it('leaves a positioned mount element as it is', () => {
    el.style.position = 'sticky';
    const fill = createFillFrame(el, root);
    expect(el.style.position).toBe('sticky');
    fill.release();
    expect(el.style.position).toBe('sticky');
  });

  it('adds no inline position to an element its stylesheet positions', () => {
    el.className = 'placed';
    createFillFrame(el, root);
    expect(el.style.position).toBe('');
  });
});

describe('release', () => {
  it.each(['', 'static'])("stops watching and restores an inline position of '%s'", (position) => {
    el.style.position = position;
    const fill = createFillFrame(el, root);
    expect(el.style.position).toBe('relative');
    const onChange = vi.fn();
    fill.observe(onChange);
    fill.release();
    expect(el.style.position).toBe(position);
    expect(FakeObserver.all[0]!.targets).toEqual([]);
    resize(900, 500);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('works without observe()', () => {
    expect(() => createFillFrame(el, root).release()).not.toThrow();
  });
});
