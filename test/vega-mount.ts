// Mount harness for the Vega examples: card and full view, failing on throws, Vega warnings and blank views
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Cleanup, Mount } from '../src/types.ts';

/**
 * happy-dom has no canvas, so getContext('2d') returns a context whose drawing calls do
 * nothing and whose measureText guesses 6px a character. Vega's parse, dataflow, scales,
 * layout and scenegraph all run for real, so a bad expression, an unknown transform or a
 * missing data file throws or logs here. Vega's own warnings (stage.render sets logLevel
 * Warn) count as failures too: "Infinite extent", "Unrecognized scale" and the like are
 * specs that draw nothing in a browser.
 *
 * The context also counts the calls that put a mark on the canvas, so an example that draws
 * nothing fails even when it logs nothing.
 */
const PAINTS = new Set<string | symbol>(['fill', 'stroke', 'fillText', 'strokeText', 'drawImage']);
const paints = new WeakMap<HTMLCanvasElement, number>();

function fakeContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const state: Record<string | symbol, unknown> = { canvas, font: '10px sans-serif' };
  return new Proxy(state, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === 'measureText') return (s: string) => ({ width: String(s).length * 6 });
      if (key === 'getImageData' || key === 'createImageData') {
        return (_x: number, _y: number, w = 1, h = 1) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
      }
      if (key === 'isPointInPath' || key === 'isPointInStroke') return () => false;
      if (key === 'getLineDash') return () => [];
      if (key.toString().startsWith('create')) return () => ({ addColorStop() {} });
      if (PAINTS.has(key)) return () => void paints.set(canvas, (paints.get(canvas) ?? 0) + 1);
      return () => {};
    },
    set(target, key, value) {
      target[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

const contexts = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>();
beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string) {
    if (kind !== '2d') return null;
    let ctx = contexts.get(this);
    if (!ctx) contexts.set(this, (ctx = fakeContext(this)));
    return ctx;
  } as typeof HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,';
  globalThis.Option ??= function Option(text = '', value?: string) {
    const o = document.createElement('option');
    o.text = text;
    o.value = value ?? text;
    return o;
  } as unknown as typeof Option;
});

/** Vega's SVG groups always hold background and foreground paths, even around no marks. */
const SVG_MARKS = ['path:not(.background):not(.foreground)', 'text', 'image', 'line'].map((m) => `.vg-view svg ${m}`).join();

/** Whether a Vega view inside `el` has drawn a mark. A canvas alone is no proof: a View adds one before it runs. */
function drewMarks(el: HTMLElement): boolean {
  const canvases = [...el.querySelectorAll<HTMLCanvasElement>('.vg-view canvas')];
  return canvases.some((c) => paints.has(c)) || el.querySelector(SVG_MARKS) !== null;
}

/** Examples that show no view until a button or a later timed step, by design. */
const STARTS_WITHOUT_VIEW = new Set(['usage-container-replace']);

const dir = join(import.meta.dirname, '..', 'packages', 'vega', 'examples');
const allSlugs = readdirSync(dir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

/**
 * Registers the mount test for one shard of the examples (every `count`th slug from
 * `index`). The examples are split over test/vega-examples-<n>.test.ts files so vitest runs
 * them in parallel workers: each mount mostly waits on timers, so shards overlap well.
 */
export function mountShard(index: number, count: number): void {
  const slugs = allSlugs.filter((_, i) => i % count === index);
  const problems: string[] = [];
  afterEach(() => {
    problems.length = 0;
    vi.restoreAllMocks();
  });
  describe.each(slugs)('vega/%s', (slug) => {
    it('mounts a card and a full view, runs them briefly, unmounts cleanly', async () => {
      const record = (...args: unknown[]): void => {
        problems.push(args.map((a) => (a instanceof Error ? a.message : String(a))).join(' '));
      };
      vi.spyOn(console, 'error').mockImplementation(record);
      vi.spyOn(console, 'warn').mockImplementation(record);
      const mod = (await import(`../packages/vega/examples/${slug}/main.ts`)) as { default: Mount };
      // Both modes at once, so the file stays fast with hundreds of examples.
      const runs = [true, false].map(async (preview) => {
        const el = document.createElement('div');
        document.body.append(el);
        const ac = new AbortController();
        const cleanup: Cleanup = await mod.default(el, { preview, signal: ac.signal });
        return { el, ac, cleanup };
      });
      const mounted = await Promise.all(runs);
      // Let loaders and the first fast timers run (the first render is already awaited).
      await new Promise((r) => setTimeout(r, 500));
      const drew = mounted.map(({ el }) => drewMarks(el));
      for (const { el, ac, cleanup } of mounted) {
        ac.abort();
        cleanup();
        el.remove();
      }
      expect(problems, problems.join('\n')).toEqual([]);
      const expected = !STARTS_WITHOUT_VIEW.has(slug);
      expect(drew, 'whether the card and the full view drew a mark').toEqual([expected, expected]);
    }, 20_000);
  });
}
