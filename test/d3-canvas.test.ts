// d3's fitCanvas: backing store at the screen's pixel ratio, CSS size, scaled context; and no other copy of it
import { globSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fitCanvas } from '../packages/d3/shared/canvas.ts';

interface FakeCanvas {
  width: number;
  height: number;
  style: Record<string, string>;
  transform: number[] | null;
  getContext(kind: string): unknown;
}

/** A canvas whose transform resets when its size is set, as a real one's does. */
function fakeCanvas(hasContext = true): FakeCanvas {
  let [w, h] = [300, 150];
  const canvas: FakeCanvas = {
    style: {},
    transform: null,
    get width() {
      return w;
    },
    set width(v) {
      w = Math.trunc(v);
      canvas.transform = null;
    },
    get height() {
      return h;
    },
    set height(v) {
      h = Math.trunc(v);
      canvas.transform = null;
    },
    getContext: () => (hasContext ? { setTransform: (...m: number[]) => (canvas.transform = m) } : null),
  };
  return canvas;
}
const fit = (c: FakeCanvas, w: number, h: number): unknown => fitCanvas(c as unknown as HTMLCanvasElement, w, h);

afterEach(() => vi.unstubAllGlobals());

describe('fitCanvas', () => {
  it('sizes the backing store by the pixel ratio and draws in CSS pixels', () => {
    vi.stubGlobal('window', { devicePixelRatio: 1.5 });
    const c = fakeCanvas();
    fit(c, 101, 60);
    expect([c.width, c.height]).toEqual([152, 90]);
    expect(c.style).toEqual({ width: '101px', height: '60px' });
    expect(c.transform).toEqual([1.5, 0, 0, 1.5, 0, 0]);
  });
  it('caps the ratio at 2 and takes a missing one as 1', () => {
    vi.stubGlobal('window', { devicePixelRatio: 3 });
    const c = fakeCanvas();
    fit(c, 100, 50);
    expect(c.width).toBe(200);
    vi.stubGlobal('window', {});
    fit(c, 100, 50);
    expect(c.width).toBe(100);
    expect(c.transform).toEqual([1, 0, 0, 1, 0, 0]);
  });
  it('throws where the browser gives no 2d context', () => {
    vi.stubGlobal('window', { devicePixelRatio: 1 });
    expect(() => fit(fakeCanvas(false), 10, 10)).toThrow('no 2d canvas context');
  });
});

it('no d3 example or shared file sizes a canvas by the pixel ratio itself', () => {
  const files = globSync('packages/d3/{shared,examples}/**/*.ts').filter((f) => f !== 'packages/d3/shared/canvas.ts');
  expect(files.length).toBeGreaterThan(100);
  expect(files.filter((f) => readFileSync(f, 'utf8').includes('devicePixelRatio'))).toEqual([]);
});
