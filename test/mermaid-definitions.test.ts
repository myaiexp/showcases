// @vitest-environment happy-dom
// Parses every diagram definition each Mermaid example renders, so a syntax slip fails here, not in a browser
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { color } from 'd3';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Cleanup, Mount } from '../src/types.ts';

/**
 * happy-dom cannot lay out an SVG, so render(), run() and renderInto() are replaced by
 * recorders and the shared playground keeps its variants instead of drawing them. What an
 * example would have drawn is then checked with the real mermaid.parse(), which needs no
 * layout. Definitions an example builds later (on a timer or on input) are not reached;
 * the first state and every playground variant are.
 */
const seen: string[] = [];
/** Calls an example made to parse() itself: a validator checks text it may never render. */
let parsedByExample = 0;

// happy-dom has no Option constructor; examples build <select> menus with it.
globalThis.Option ??= function Option(text = '', value?: string) {
  const o = document.createElement('option');
  o.text = text;
  o.value = value ?? text;
  return o;
} as unknown as typeof Option;

vi.mock('../packages/mermaid/shared/setup.ts', async () => {
  // The real setup runs its page-wide initialize() on the real mermaid, so the colour
  // check below resolves the same config the gallery draws with.
  const actual = await vi.importActual<typeof import('../packages/mermaid/shared/setup.ts')>(
    '../packages/mermaid/shared/setup.ts',
  );
  const { default: real } = await import('mermaid');
  const record = (code: string): void => void seen.push(code);
  const mermaid = {
    ...real,
    initialize: () => {},
    parse: (...args: Parameters<typeof real.parse>) => {
      parsedByExample++;
      return real.parse(...args);
    },
    render: async (_id: string, code: string) => {
      record(code);
      return { svg: '<svg></svg>', diagramType: 'recorded', bindFunctions: undefined };
    },
    run: async (opts?: { nodes?: ArrayLike<Element>; querySelector?: string }) => {
      const nodes = opts?.nodes ?? document.querySelectorAll(opts?.querySelector ?? '.mermaid');
      for (const n of Array.from(nodes)) record(n.textContent ?? '');
    },
  };
  return {
    BASE_CONFIG: actual.BASE_CONFIG,
    mermaid,
    nextId: () => 'mm-test',
    renderInto: async (_target: HTMLElement, code: string) => {
      record(code);
      return { svg: null, diagramType: 'recorded' };
    },
  };
});

vi.mock('../packages/mermaid/shared/playground.ts', () => ({
  diagramBox: (el: HTMLElement) => el.appendChild(document.createElement('div')),
  statusLine: () => () => {},
  playground: (_el: HTMLElement, _ctx: unknown, opts: { variants: readonly { code: string }[] }) => {
    for (const v of opts.variants) seen.push(v.code);
    return () => {};
  },
}));

const EXAMPLES = join(import.meta.dirname, '../packages/mermaid/examples');
const slugs = readdirSync(EXAMPLES, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

/** The gallery page background (base.css --bg): diagrams draw on it with no backdrop. */
const PAGE_BG = '#09090b';

function luminance(css: string): number {
  const c = color(css)?.rgb();
  if (!c) throw new Error(`unparseable colour ${css}`);
  const ch = (v: number): number => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
}
const contrast = (a: string, b: string): number => {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

/**
 * Colours the dark theme leaves near black on this page, per diagram type, read from the
 * config mermaid resolves for one definition (site config plus its frontmatter). treeView's
 * fallbacks are its renderer's own defaults (styles.ts defaultTreeViewDiagramStyles).
 * Graphics need 3:1 against the page, text 4.5:1 (WCAG 1.4.11, 1.4.3). A variable the
 * definition sets itself is the example's choice (often the docs' own sample) and is skipped.
 */
async function unreadable(code: string): Promise<string[]> {
  const { default: mermaid } = await import('mermaid');
  const { diagramType } = await mermaid.parse(code);
  const tv = (mermaid.mermaidAPI.getConfig().themeVariables ?? {}) as Record<string, unknown>;
  const bad: string[] = [];
  const need = (name: string, value: string, min: number): void => {
    if (code.includes(`${name.split('.').pop()}:`)) return;
    const r = contrast(value, PAGE_BG);
    if (r < min) bad.push(`${name} ${value} is ${r.toFixed(2)}:1 on ${PAGE_BG}`);
  };
  if (diagramType === 'radar') {
    const curves = code.split('\n').filter((l) => /^\s*curve\s/.test(l)).length;
    for (let i = 0; i < curves; i++) need(`cScale${i}`, String(tv[`cScale${i}`]), 3);
  }
  if (diagramType === 'treeView') {
    const t = (tv.treeView ?? {}) as Record<string, string>;
    need('treeView.labelColor', t.labelColor ?? 'black', 4.5);
    need('treeView.lineColor', t.lineColor ?? 'black', 3);
  }
  return bad;
}

describe.each(slugs)('mermaid/%s', (slug) => {
  let codes: string[] = [];

  beforeAll(async () => {
    const { default: mount } = (await import(join(EXAMPLES, slug, 'main.ts'))) as { default: Mount };
    seen.length = 0;
    parsedByExample = 0;
    for (const preview of [false, true]) {
      const el = document.createElement('div');
      document.body.append(el);
      const controller = new AbortController();
      const cleanup: Cleanup | void = await mount(el, { preview, signal: controller.signal });
      controller.abort();
      cleanup?.();
    }
    codes = [...new Set(seen)].filter((c) => c.trim() !== '');
  });

  afterAll(() => {
    document.body.replaceChildren();
  });

  it('renders only definitions that parse', async () => {
    // The real mermaid is imported only now, after the mocks: the example's own imports
    // (an external diagram such as ZenUML registering itself) have already run.
    const { default: mermaid } = await import('mermaid');
    expect(codes.length + parsedByExample, 'the example rendered no diagram').toBeGreaterThan(0);
    for (const code of codes) {
      await expect(mermaid.parse(code), code).resolves.toBeTruthy();
    }
  });

  it('draws radar curves and treeView labels in colours readable on the dark page', async () => {
    for (const code of codes) expect(await unreadable(code), code).toEqual([]);
  });
});
