// @vitest-environment happy-dom
// Mounts every Penrose example and solves every trio it shows, so a Penrose slip fails here
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Cleanup, Mount } from '../src/types.ts';

/**
 * The playground is swapped for one that runs every variant in turn (a card shows one at a
 * time), and the page-wide solver for one that optimizes to convergence in one go. Each
 * trio is compiled, solved and rendered through the real layout code; a failure is kept
 * with the trio it came from. A program holding the comment "(deliberate error)" is
 * allowed to fail, and must. Penrose itself is wrapped to count its calls, so an example
 * that solves nothing fails too, whichever of these it was meant to go through.
 */
interface Failure {
  message: string;
  trio: string;
}
const failures: Failure[] = [];
const slow: string[] = [];
/** Calls since the example mounted, by the layer they went through. */
const calls = { playground: 0, layout: 0, core: 0 };
/** Work the example started, awaited or not; settle() waits for all of it. */
const pending: Promise<unknown>[] = [];
const track = <T>(work: Promise<T>): Promise<T> => {
  pending.push(work);
  return work;
};
let deliberateFailed = false;
const DELIBERATE = '(deliberate error)';
/** A trio holding this comment may lay out shapes off canvas or with negative sizes. */
const DEGENERATE_OK = '(degenerate on purpose)';
/** The trio the last run compiled; resamples solve the same one. */
let lastTrio = '';
/** A solve slower than this in Node would stall a card. */
const SLOW_MS = 6000;

const STARTS_WORK = new Set(['compile', 'diagram', 'problem']);

/**
 * `core` with the calls that start real work counted and tracked. Every export is read through a
 * getter, because the bundle's are still undefined when its import resolves and fill in later.
 */
function counted<M extends object>(core: M): M {
  const wrapped = {};
  for (const name of Object.keys(core)) {
    const get = (): unknown => {
      const real: unknown = core[name as keyof M];
      if (!STARTS_WORK.has(name) || typeof real !== 'function') return real;
      return (...args: unknown[]) => {
        calls.core++;
        return track(real(...args) as Promise<unknown>);
      };
    };
    Object.defineProperty(wrapped, name, { get, enumerable: true });
  }
  return wrapped as M;
}

vi.mock('@penrose/core', async (importActual) => counted(await importActual<typeof import('@penrose/core')>()));
vi.mock('@penrose/core/bundle', async (importActual) => counted(await importActual<typeof import('@penrose/core/bundle')>()));

vi.mock('../packages/penrose/shared/solver.ts', async () => {
  const core = await import('@penrose/core');
  type Opts = import('../packages/penrose/shared/solver.ts').SolveOptions;
  return {
    solve(start: import('@penrose/core').PenroseState, opts: Opts) {
      queueMicrotask(() => {
        const t0 = performance.now();
        const res = core.optimize(start);
        if (opts.signal.aborted) return;
        const ms = performance.now() - t0;
        if (ms > SLOW_MS) slow.push(`${Math.round(ms)} ms`);
        if (res.isErr()) return opts.onError(res.error);
        if (!lastTrio.includes(DEGENERATE_OK)) {
          for (const problem of degenerate(res.value)) {
            failures.push({ message: `variation "${res.value.variation}": ${problem}`, trio: lastTrio });
          }
        }
        opts.onStep(res.value, { iterations: 0, slices: 1, done: true });
      });
    },
  };
});

vi.mock('../packages/penrose/shared/layout.ts', async (importActual) => {
  const real = await importActual<typeof import('../packages/penrose/shared/layout.ts')>();
  const { errorText } = await import('../packages/penrose/shared/stage.ts');
  return {
    ...real,
    createLayout(stage: Parameters<typeof real.createLayout>[0], hooks: Parameters<typeof real.createLayout>[1] = {}) {
      let last = '';
      let errored = false;
      const layout = real.createLayout(stage, {
        ...hooks,
        onError(err) {
          errored = true;
          if (last.includes(DELIBERATE)) deliberateFailed = true;
          else failures.push({ message: errorText(err), trio: last });
          hooks.onError?.(err);
        },
      });
      const { run, resample, replay } = layout;
      const solveTrio = async (trio: Parameters<typeof run>[0]): Promise<void> => {
        last = lastTrio = `${trio.domain}\n---\n${trio.substance}\n---\n${trio.style}`;
        errored = false;
        await run(trio);
        // A trio marked as a deliberate error must not compile and solve cleanly.
        if (last.includes(DELIBERATE) && !errored) failures.push({ message: 'the deliberate error solved fine', trio: last });
      };
      layout.run = (trio) => {
        calls.layout++;
        return track(solveTrio(trio));
      };
      layout.resample = (variation) => track(resample(variation));
      layout.replay = () => track(replay());
      return layout;
    },
  };
});

vi.mock('../packages/penrose/shared/playground.ts', async (importActual) => {
  const real = await importActual<typeof import('../packages/penrose/shared/playground.ts')>();
  const { createLayout } = await import('../packages/penrose/shared/layout.ts');
  return {
    ...real,
    playground(stage: Parameters<typeof real.playground>[0], opts: Parameters<typeof real.playground>[1]) {
      calls.playground++;
      const layout = createLayout(stage, opts);
      const variants: readonly import('../packages/penrose/shared/playground.ts').Variant[] = opts.variants?.length
        ? opts.variants
        : [{ label: '' }];
      void track(
        (async () => {
          for (const v of [...variants.slice(1), variants[0]!]) {
            await layout.run(real.trioOf(opts, v));
          }
          // Without variants a card cycles the trio through its variations (playground.ts).
          if (variants.length < 2) for (const v of real.cardVariations(opts).slice(1)) await layout.resample(v);
        })(),
      );
      return layout;
    },
  };
});

type Prop = { tag: string; contents: unknown };
/**
 * What a solve should never leave behind: a negative size, or a shape that keeps
 * ensureOnCanvas with its centre off the canvas (Penrose's canvas is centred on 0, 0).
 * A radius left free with nothing but ensureOnCanvas can run through zero and away.
 */
function degenerate(state: import('@penrose/core').PenroseState): string[] {
  const { width, height } = state.canvas;
  const found: string[] = [];
  const visit = (shape: Record<string, Prop>): void => {
    const name = String(shape['name']?.contents ?? '?');
    for (const key of ['r', 'rx', 'ry', 'width', 'height']) {
      const p = shape[key];
      if (p?.tag === 'FloatV' && typeof p.contents === 'number' && p.contents < -1e-3) {
        found.push(`${name}.${key} = ${p.contents.toFixed(1)}`);
      }
    }
    const center = shape['center']?.contents;
    if (shape['ensureOnCanvas']?.contents === true && Array.isArray(center)) {
      const [x, y] = center as number[];
      if (Math.abs(x!) > width / 2 + 2 || Math.abs(y!) > height / 2 + 2) {
        found.push(`${name}.center (${x!.toFixed(0)}, ${y!.toFixed(0)}) is off the ${width}×${height} canvas`);
      }
    }
    const members = shape['shapes']?.contents;
    if (Array.isArray(members)) for (const m of members) visit(m as Record<string, Prop>);
  };
  for (const shape of state.computeShapes(state.varyingValues)) visit(shape as unknown as Record<string, Prop>);
  return found;
}

beforeAll(() => {
  // MathJax checks `instanceof window.Document`, which happy-dom's documents fail.
  Object.defineProperty(window.Document, Symbol.hasInstance, { value: (x: { nodeType?: number }) => x?.nodeType === 9 });
  // happy-dom has no 2D canvas; Text shapes measure through one. Width ≈ 0.55em a character.
  const measure = (text: string, size: number) => ({
    width: text.length * size * 0.55,
    actualBoundingBoxAscent: size * 0.75,
    actualBoundingBoxDescent: size * 0.25,
    actualBoundingBoxLeft: 0,
    actualBoundingBoxRight: text.length * size * 0.55,
    fontBoundingBoxAscent: size * 0.8,
    fontBoundingBoxDescent: size * 0.2,
  });
  // @penrose/core/bundle fetches its optimizer WASM from a data: URL, which happy-dom's
  // fetch cannot load; answer those from the URL itself. WebAssembly.instantiateStreaming
  // takes only Node's own Response, so the WASM goes out untyped: wasm-bindgen then falls
  // back to instantiating the bytes.
  const pageFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    const data = /^data:([^;,]*)(;base64)?,(.*)$/s.exec(url);
    if (!data) return pageFetch(input, init);
    const bytes = data[2] ? Buffer.from(data[3]!, 'base64') : Buffer.from(decodeURIComponent(data[3]!));
    const type = data[1] === 'application/wasm' ? 'application/octet-stream' : data[1] || 'text/plain';
    return new Response(bytes, { headers: { 'content-type': type } });
  }) as typeof fetch;
  HTMLCanvasElement.prototype.getContext = function getContext() {
    const ctx = { font: '12px sans-serif', textBaseline: 'alphabetic' };
    return Object.assign(ctx, {
      measureText: (t: string) => measure(t, Number(/(\d+(?:\.\d+)?)px/.exec(ctx.font)?.[1] ?? 12)),
    });
  } as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

// happy-dom has no Option constructor; the stage builds <select> menus with it.
globalThis.Option ??= function Option(text = '', value?: string) {
  const o = document.createElement('option');
  o.text = text;
  o.value = value ?? text;
  return o;
} as unknown as typeof Option;

const EXAMPLES = join(import.meta.dirname, '../packages/penrose/examples');
const slugs = readdirSync(EXAMPLES, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const settle = async (): Promise<void> => {
  // Runs can start more runs when they settle, so wait until a pass adds none.
  for (let before = -1; before !== pending.length; ) {
    before = pending.length;
    await Promise.allSettled(pending);
    await new Promise((r) => setTimeout(r, 20));
  }
};

/** The layer an example's main.ts solves through, by what it imports: a mock that stops intercepting leaves its count at 0. */
function layerOf(slug: string): keyof typeof calls {
  const main = readFileSync(join(EXAMPLES, slug, 'main.ts'), 'utf8');
  if (main.includes("from '../../shared/playground.ts'")) return 'playground';
  return main.includes("from '../../shared/layout.ts'") ? 'layout' : 'core';
}

describe.each(slugs)('penrose/%s', (slug) => {
  afterAll(() => {
    document.body.replaceChildren();
  });

  it('compiles, solves and renders every trio it shows', async () => {
    const { default: mount } = (await import(join(EXAMPLES, slug, 'main.ts'))) as { default: Mount };
    failures.length = 0;
    slow.length = 0;
    pending.length = 0;
    Object.assign(calls, { playground: 0, layout: 0, core: 0 });
    deliberateFailed = false;
    const el = document.createElement('div');
    document.body.append(el);
    const controller = new AbortController();
    const cleanup: Cleanup | void = await mount(el, { preview: false, signal: controller.signal });
    await settle();
    await new Promise((r) => setTimeout(r, 50));
    const bad = el.querySelector('[data-tone="bad"]')?.textContent ?? '';
    controller.abort();
    cleanup?.();
    const layer = layerOf(slug);
    expect(calls[layer], `the example solved nothing through ${layer}`).toBeGreaterThan(0);
    expect(calls.core, 'the example never called Penrose').toBeGreaterThan(0);
    expect(failures.map((f) => `${f.message}\n${f.trio}`)).toEqual([]);
    expect(slow, `a solve took longer than ${SLOW_MS} ms`).toEqual([]);
    if (!deliberateFailed) expect(bad, 'the caption reports an error').toBe('');
  }, 60_000);
});

it('found Penrose examples to mount', () => {
  expect(slugs.length).toBeGreaterThan(0);
});
