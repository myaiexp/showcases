// @vitest-environment happy-dom
// Phaser's parent-size check: a scrolled page must not read as a resize
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixParentCheck } from '../packages/phaser/shared/parent-check.ts';

/** A ScaleManager's checked fields over a parent and canvas whose client rects the test sets. */
function fakeScale(): {
  scale: Parameters<typeof fixParentCheck>[0];
  parentRect: { left: number; top: number; width: number; height: number };
  canvasRect: { left: number; top: number; width: number; height: number };
  updates: () => number;
} {
  const parentRect = { left: 0, top: 100, width: 400, height: 200 };
  const canvasRect = { left: 0, top: 100, width: 400, height: 200 };
  const parent = document.createElement('div');
  const canvas = document.createElement('canvas');
  parent.getBoundingClientRect = () => DOMRect.fromRect({ x: parentRect.left, y: parentRect.top, width: parentRect.width, height: parentRect.height });
  canvas.getBoundingClientRect = () => DOMRect.fromRect({ x: canvasRect.left, y: canvasRect.top, width: canvasRect.width, height: canvasRect.height });
  let n = 0;
  const canvasBounds = { x: 0, y: 0, width: 0, height: 0 };
  const scale = {
    parent,
    parentIsWindow: false,
    parentSize: {
      width: 400,
      height: 200,
      setSize(w: number, h: number) {
        this.width = w;
        this.height = h;
      },
    },
    canvas,
    canvasBounds,
    updateBounds() {
      n++;
      // ScaleManager.updateBounds: page coordinates.
      const r = canvas.getBoundingClientRect();
      Object.assign(canvasBounds, { x: r.left + window.pageXOffset, y: r.top + window.pageYOffset, width: r.width, height: r.height });
    },
    getParentBounds: () => {
      throw new Error('replaced by fixParentCheck');
    },
  };
  scale.updateBounds();
  n = 0;
  return { scale: scale as never, parentRect, canvasRect, updates: () => n };
}

/** Scrolls the page by `dy`: client rects move up, page coordinates stay. */
function scroll(f: ReturnType<typeof fakeScale>, dy: number): void {
  vi.spyOn(window, 'pageYOffset', 'get').mockReturnValue(dy);
  f.parentRect.top -= dy;
  f.canvasRect.top -= dy;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fixParentCheck', () => {
  it('a scrolled page with nothing resized is no change', () => {
    const f = fakeScale();
    fixParentCheck(f.scale);
    scroll(f, 60);
    expect(f.scale.getParentBounds()).toBe(false);
    expect(f.scale.getParentBounds()).toBe(false);
    expect(f.updates()).toBe(0);
  });

  it('a resized parent is a change, once', () => {
    const f = fakeScale();
    fixParentCheck(f.scale);
    f.parentRect.width = 500;
    expect(f.scale.getParentBounds()).toBe(true);
    expect(f.scale.parentSize.width).toBe(500);
    expect(f.scale.getParentBounds()).toBe(false);
  });

  it('a canvas moved on the page re-measures its bounds without reporting a resize', () => {
    const f = fakeScale();
    fixParentCheck(f.scale);
    f.parentRect.top += 30;
    f.canvasRect.top += 30;
    expect(f.scale.getParentBounds()).toBe(false);
    expect(f.updates()).toBe(1);
    expect(f.scale.canvasBounds.y).toBe(130);
    expect(f.scale.getParentBounds()).toBe(false);
    expect(f.updates()).toBe(1);
  });
});
