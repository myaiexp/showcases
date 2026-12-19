// Canvas stand-in for Pretext tests: predictable widths, installed before the first prepare()
import { clearCache, setLocale } from '@chenglou/pretext';

const graphemes = new Intl.Segmenter('en', { granularity: 'grapheme' });

/** Width of `text` in `font`: half the px size per grapheme, a quarter per space. */
export function stubWidth(text: string, font: string): number {
  const px = Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 16);
  let w = 0;
  for (const { segment } of graphemes.segment(text)) w += segment === ' ' ? 0.25 : 0.5;
  return w * px;
}

class StubContext {
  font = '16px sans-serif';
  measureText(text: string): { width: number } {
    return { width: stubWidth(text, this.font) };
  }
}

class StubOffscreenCanvas {
  width: number;
  height: number;
  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }
  getContext(): StubContext {
    return new StubContext();
  }
}

// The README's "Outside a browser" recipe: a global OffscreenCanvas before the first prepare().
(globalThis as { OffscreenCanvas?: unknown }).OffscreenCanvas = StubOffscreenCanvas;

/** Back to the page locale and empty caches; call in beforeEach. */
export function resetPretext(): void {
  setLocale();
  clearCache();
}
