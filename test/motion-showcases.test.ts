// @vitest-environment happy-dom
// Motion showcases animate through shared/live.ts, touch nothing page-wide and stay offline
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { motionValue, scopeMotion } from 'motion';
import { describe, expect, it, vi } from 'vitest';
import { createLive, type Controls } from '../packages/motion/shared/live.ts';
import { exampleSources } from './example-sources.ts';
import { blankLiterals, stripComments } from './source-text.ts';

/** Index of the `)` that closes the `(` at `open` in `blank` (blankLiterals output); null if unclosed. */
function closingParen(blank: string, open: number): number | null {
  let depth = 0;
  for (let i = open; i < blank.length; i++) {
    if (blank[i] === '(') depth++;
    else if (blank[i] === ')' && --depth === 0) return i;
  }
  return null;
}

/** Finds each bare call of a name (not a method, not part of a longer identifier) as [index, args]. */
function callFinder(code: string): (name: string) => [number, string | null][] {
  const blank = blankLiterals(code);
  return (name) =>
    [...code.matchAll(new RegExp(`(?<![\\w$.])${name}\\s*\\(`, 'g'))].map((m) => {
      const open = m.index + m[0].length - 1;
      const close = closingParen(blank, open);
      return [m.index, close === null ? null : code.slice(open + 1, close)];
    });
}

const BANNED_IMPORTS = ['animate', 'animateLayout', 'animateView', 'delay'];

/** Every rule of the design doc's guard that `code` (comments stripped) breaks. */
export function guardProblems(code: string): string[] {
  const problems: string[] = [];
  const calls = callFinder(code);
  for (const m of code.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*['"]motion['"]/g)) {
    const names = m[1]!.split(',').map((n) => n.trim().split(/\s+as\s+/)[0]!.replace(/^type\s+/, ''));
    for (const n of names) if (BANNED_IMPORTS.includes(n)) problems.push(`'${n}' imported from motion: use live.slot(key)`);
  }
  if (/import\s*\*\s*as\s+\w+\s+from\s*['"]motion['"]/.test(code) && !/import\s+type\s*\*/.test(code)) {
    problems.push("namespace import of 'motion': import gestures by name, animate through live");
  }
  if (calls('delay').length) problems.push('delay(): use live.after / live.every');
  if (/\b(?:loopGesture|gesture)\b[^;]*from\s*['"][^'"]*shared\/pointer/.test(code)) {
    problems.push('scripted pointer gestures: a card calls the piece actions instead');
  }
  if (/\bmatchMedia\b/.test(code)) problems.push('matchMedia reads the window');
  for (const [at, args] of calls('scroll')) {
    if (args === null || !/\bcontainer\b/.test(args)) problems.push(`scroll() without container at ${at}`);
  }
  for (const [at, args] of calls('resize')) {
    if (args !== null && /^\s*(?:\(|function\b|async\b)/.test(args)) problems.push(`window-level resize() at ${at}`);
  }
  const loops = ['read', 'update', 'render', 'preRender', 'postRender']
    .flatMap((n) => calls(`frame\\.${n}`).concat(calls(n)))
    .filter(([, args]) => args !== null && /,\s*true\s*$/.test(args)).length;
  const cancels = code.match(/\bcancelFrame\(/g)?.length ?? 0;
  if (loops > cancels) problems.push(`frame loops ×${loops} but cancelFrame ×${cancels}`);
  if (/\bfetch\s*\(/.test(code) || /\bXMLHttpRequest\b/.test(code)) problems.push('network request');
  const plain = code.replace(/['"`]http:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xlink|1999\/xhtml)['"`]/g, "''");
  if (/https?:\/\//i.test(plain)) problems.push('URL in code');
  if (/\b(?:document|window)\.addEventListener\(\s*(['"`])(?!resize\1)/.test(code)) {
    problems.push('listener on document/window: keys go on the focusable root');
  }
  return problems;
}

describe('the guard rules', () => {
  const bad = (src: string): number => guardProblems(stripComments(src)).length;
  it('keeps animation on live', () => {
    expect(bad("import { animate, drag } from 'motion';")).toBe(1);
    expect(bad("import { drag, press, styleEffect } from 'motion';")).toBe(0);
    expect(bad("import { delay as wait } from 'motion';")).toBe(1);
    expect(bad("import type { AnimationOptions } from 'motion';")).toBe(0);
    expect(bad('delay(tick, 2)')).toBe(1);
    expect(bad('animate(x, { delay: 0.2 })')).toBe(0);
    expect(bad("import { loopGesture } from '../../shared/pointer.ts';")).toBe(1);
  });
  it('scrolls and resizes only the piece', () => {
    expect(bad('scroll(cb, { container: box })')).toBe(0);
    expect(bad("scroll(live.slot('k').animate(a, { y: [0, 1] }), { container })")).toBe(0);
    expect(bad('scroll(cb)')).toBe(1);
    expect(bad("scroll(a, { axis: 'x' })")).toBe(1);
    expect(bad('el.scroll(0, 0); autoScroll(x); box.scrollTo(0, 1)')).toBe(0);
    expect(bad('resize((e) => 1)')).toBe(1);
    expect(bad('resize(box, f)')).toBe(0);
  });
  it('pairs frame loops with cancelFrame', () => {
    expect(bad('frame.update(f, true)')).toBe(1);
    expect(bad('frame.update(f, true); cancelFrame(f)')).toBe(0);
    expect(bad('frame.render(() => draw(a, b))')).toBe(0);
    expect(bad("frame.update(() => f(s.replace(/['(]/, '')), true)")).toBe(1);
  });
  it('stays offline, keeps keys on the root, reads code not comments', () => {
    expect(bad("window.addEventListener('keydown', f)")).toBe(1);
    expect(bad("window.addEventListener('resize', f)")).toBe(0);
    expect(bad('const ns = "http://www.w3.org/2000/svg"')).toBe(0);
    expect(bad('const u = "https://example.org"')).toBe(1);
    expect(bad('// delay(tick, 2)\n/* fetch(x) */ const a = 1;')).toBe(0);
  });
});

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Controls whose `finished` resolves only when told, and which record stop(). */
function fakeControls(): Controls & { stopped: boolean; finish(): void } {
  let finish = (): void => undefined;
  const finished = new Promise<void>((r) => (finish = r));
  const c = { stopped: false, finished, stop: () => void (c.stopped = true), finish: () => finish() };
  return c;
}

describe('createLive', () => {
  it('empties a slot when its animation finishes', async () => {
    const live = createLive();
    live.slot('a').animate(motionValue(0), 1, { duration: 0.05 });
    expect(live.size).toBe(1);
    await vi.waitFor(() => expect(live.size).toBe(0), { timeout: 4000 });
  });

  it('stops the last animation on a slot when the next starts', () => {
    const live = createLive();
    const v = motionValue(0);
    const first = live.slot('v').animate(v, 10, { duration: 1 });
    live.slot('v').animate(v, 20, { duration: 1 });
    expect(first.state).toBe('idle');
    expect(live.size).toBe(1);
    live.kill();
  });

  it('kill() stops running animations and pending timers', async () => {
    const live = createLive();
    const v = motionValue(0);
    const a = live.slot('v').animate(v, 10, { duration: 5 });
    let fired = 0;
    live.after(0.02, () => fired++);
    live.every(0.02, () => fired++);
    live.kill();
    expect(a.state).toBe('idle');
    expect(live.size).toBe(0);
    await sleep(80);
    expect(fired).toBe(0);
  });

  it('runs outside the scope a gesture callback would put it in', async () => {
    const live = createLive();
    const v = motionValue(0);
    const scope = scopeMotion(() => undefined);
    const a = scope.run(() => live.slot('v').animate(v, 10, { duration: 1 }));
    scope.stop();
    await sleep(30);
    expect(a.state).toBe('running');
    live.kill();
  });

  it('stops controls that arrive after kill() or after their slot moved on', async () => {
    const live = createLive();
    let resolveLate = (_c: Controls): void => undefined;
    const late = fakeControls();
    live.slot('l').track({ then: (r: (c: Controls) => void) => void (resolveLate = r) });
    expect(live.size).toBe(1);
    const newer = fakeControls();
    live.slot('l').track(newer);
    resolveLate(late);
    expect(late.stopped).toBe(true);
    expect(newer.stopped).toBe(false);
    newer.finish();
    await sleep(0);
    expect(live.size).toBe(0);

    const afterKill = fakeControls();
    let resolveAfter = (_c: Controls): void => undefined;
    live.slot('k').track({ then: (r: (c: Controls) => void) => void (resolveAfter = r) });
    live.kill();
    resolveAfter(afterKill);
    expect(afterKill.stopped).toBe(true);
  });
});

describe('createLive layout slots', () => {
  it('does not stop a superseded layout animation: Motion hands its elements over', async () => {
    const made: (Controls & { stopped: boolean })[] = [];
    const M = {
      animate: () => fakeControls(),
      animateLayout: () => {
        const c = fakeControls();
        made.push(c);
        return { then: (r: (c: Controls) => void) => void Promise.resolve().then(() => r(c)), shared: () => undefined };
      },
      scopeMotion: scopeMotion,
      flushLayoutSnapshots: () => undefined,
    } as unknown as Parameters<typeof createLive>[0];
    const live = createLive(M);
    const root = document.createElement('div');
    live.slot('l').layout(root, () => undefined);
    await sleep(0);
    live.slot('l').layout(root, () => undefined);
    await sleep(0);
    expect(made[0]!.stopped).toBe(false);
    live.kill();
    expect(made[1]!.stopped).toBe(true);
  });
});

describe('createLive layout release', () => {
  it('removes layout-animated elements under each root in one last instant update', () => {
    const calls: { root: unknown; update: () => void; opts: unknown }[] = [];
    let flushed = 0;
    const builder = { then: (r: (c: Controls) => void) => void r(fakeControls()), shared: () => builder };
    const M = {
      animate: () => fakeControls(),
      animateLayout: (root: unknown, update: () => void, opts: unknown) => (calls.push({ root, update, opts }), builder),
      scopeMotion: scopeMotion,
      flushLayoutSnapshots: () => void flushed++,
    } as unknown as Parameters<typeof createLive>[0];
    const live = createLive(M);
    const root = document.createElement('div');
    root.innerHTML = '<p data-layout></p><b data-layout-id="x"></b><i></i><div class="inner"><u data-layout></u><s data-layout-lifted></s></div>';
    const inner = root.querySelector<HTMLElement>('.inner')!;
    live.slot('a').layout(root, () => undefined);
    live.slot('b').layout(inner, () => undefined);
    calls.length = 0;
    live.kill();
    // One update, on the outer root only (the inner root is inside it), removing all three adopted elements.
    expect(calls).toHaveLength(1);
    expect(calls[0]!.root).toBe(root);
    expect(calls[0]!.opts).toEqual({ duration: 0 });
    expect(flushed).toBe(1);
    // The lifted element gets data-layout back before the update, so Motion tracks it.
    expect(root.querySelector('s')!.hasAttribute('data-layout')).toBe(true);
    calls[0]!.update();
    expect(root.querySelectorAll('[data-layout], [data-layout-id], [data-layout-lifted]')).toHaveLength(0);
    expect(root.querySelector('i')).not.toBeNull();
  });
});

const root = join(import.meta.dirname, '../packages/motion/examples');
const showcaseFiles = exampleSources('motion').filter(([name]) =>
  existsSync(join(root, name.split('/')[0]!, 'showcase.ts')),
);

describe('motion showcases', () => {
  it('finds the showcases', () => {
    expect(showcaseFiles.length).toBeGreaterThan(0);
  });

  it.each(showcaseFiles)('%s', (_name, src) => {
    expect(guardProblems(stripComments(src))).toEqual([]);
  });
});
