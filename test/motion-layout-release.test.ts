// @vitest-environment happy-dom
// Motion reference examples that run animateLayout leave no projection nodes behind on unmount
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as Motion from 'motion';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Mount } from '../src/types.ts';

// animateLayout() mounts a projection node per layout-animated element on Motion's page-wide root and only
// drops it when a later layout update removes the element, so an example that unmounts without one leaks
// every node (and its element) for the life of the page.

const dir = join(import.meta.dirname, '../packages/motion/examples');
const layoutExamples = readdirSync(dir).filter(
  (slug) =>
    existsSync(join(dir, slug, 'meta.ts')) &&
    existsSync(join(dir, slug, 'main.ts')) &&
    /\banimateLayout\s*\(/.test(readFileSync(join(dir, slug, 'main.ts'), 'utf8')),
);

interface ProjectionNode {
  instance?: Element;
}
const root = (Motion as unknown as { rootProjectionNode: { current?: { nodes?: { children: ProjectionNode[] } } } })
  .rootProjectionNode;
/** Projection nodes still mounted whose element is `el` or inside it. */
const held = (el: Element): Element[] =>
  (root.current?.nodes?.children ?? []).map((n) => n.instance).filter((e): e is Element => !!e && el.contains(e));

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

describe('motion reference examples with animateLayout', () => {
  // The Web Animations spec marks the finished promise that cancel() rejects as handled; happy-dom does not,
  // so scope.cancel() on a running animation would surface here as an unhandled AbortError.
  const cancel = Animation.prototype.cancel;
  beforeAll(() => {
    Animation.prototype.cancel = function (this: Animation) {
      this.finished.catch(() => undefined);
      cancel.call(this);
    };
  });
  afterAll(() => {
    Animation.prototype.cancel = cancel;
  });

  it('finds them', () => {
    expect(layoutExamples.length).toBeGreaterThanOrEqual(10);
  });

  it(
    'release every projection node on unmount',
    async () => {
      const mounted = await Promise.all(
        layoutExamples.map(async (slug) => {
          const mount = ((await import(join(dir, slug, 'main.ts'))) as { default: Mount }).default;
          const el = document.createElement('div');
          el.dataset.example = `motion/${slug}`;
          document.body.append(el);
          const cleanup = await mount(el, { preview: true, signal: new AbortController().signal });
          return { slug, el, cleanup };
        }),
      );
      // Every card loop has run at least one layout update by now (the slowest starts at 3 s).
      await sleep(3600);
      const used = mounted.filter(({ el }) => held(el).length > 0).map(({ slug }) => slug);
      expect(used.length, 'the card loops ran layout updates').toBeGreaterThan(layoutExamples.length / 2);
      for (const m of mounted) {
        m.cleanup();
        m.el.remove();
      }
      await sleep(100);
      const leaks = Object.fromEntries(
        mounted.map(({ slug, el }) => [slug, held(el).map((e) => e.tagName.toLowerCase() + (e.className ? `.${e.className}` : ''))]),
      );
      expect(Object.fromEntries(Object.entries(leaks).filter(([, l]) => l.length))).toEqual({});
    },
    15_000,
  );
});
