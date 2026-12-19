// GSAP showcases leave page-wide state alone, scroll only their own scroller, and stay offline
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { gsap } from 'gsap';
import { describe, expect, it } from 'vitest';
import { createLive } from '../packages/gsap/shared/live.ts';
import { exampleSources } from './example-sources.ts';

/** Removes // and /* *\/ comments, leaving string and template literals intact. */
export function stripComments(src: string): string {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    const next = src[i + 1];
    if (c === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') i++;
    } else if (c === '/' && next === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end < 0 ? src.length : end + 2;
    } else if (c === "'" || c === '"' || c === '`') {
      const end = stringEnd(src, i);
      out += src.slice(i, end);
      i = end;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

/** Index just past the string literal that opens at `start`. */
function stringEnd(src: string, start: number): number {
  const q = src[start];
  let i = start + 1;
  while (i < src.length && src[i] !== q) i += src[i] === '\\' ? 2 : 1;
  return i + 1;
}

/** The `{ … }` object literal that opens at `start`, braces inside strings ignored. */
function objectAt(src: string, start: number): string | null {
  let depth = 0;
  let i = start;
  while (i < src.length) {
    const c = src[i]!;
    if (c === "'" || c === '"' || c === '`') {
      i = stringEnd(src, i);
      continue;
    }
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return src.slice(start, i + 1);
    i++;
  }
  return null;
}

/** Every ScrollTrigger config in `code` that lacks a `scroller`, or isn't an inline object. */
export function scrollerProblems(code: string): string[] {
  const problems: string[] = [];
  for (const m of code.matchAll(/\bScrollTrigger\.create\(|\bscrollTrigger\s*:/g)) {
    let at = m.index + m[0].length;
    while (/\s/.test(code[at] ?? '')) at++;
    const obj = code[at] === '{' ? objectAt(code, at) : null;
    const where = code.slice(m.index, m.index + 40).replace(/\s+/g, ' ');
    if (!obj) problems.push(`not an inline config object: ${where}`);
    else if (!/\bscroller\b/.test(obj)) problems.push(`no scroller: ${where}`);
  }
  return problems;
}

const PAGE_WIDE: [RegExp, string][] = [
  [/\bgsap\.(defaults|config)\(/, 'gsap.defaults/config change every animation on the page'],
  [/\bmatchMedia\(/, 'gsap.matchMedia reads the window: use shared/frame.ts'],
  [/\bexportRoot\(/, 'exportRoot takes every animation on the page'],
  [/\bnormalizeScroll\b/, 'normalizeScroll takes over the page scroll'],
  [/\bScrollSmoother\b/, 'ScrollSmoother takes over the page scroll'],
  [
    /\bScrollTrigger\.(defaults|config|refresh|getAll|killAll|update|sort|clearScrollMemory)\b/,
    'ScrollTrigger statics act on every trigger on the page: use the instance',
  ],
];

/** Every page-wide, network or listener rule `code` (comments stripped) breaks. */
export function guardProblems(code: string): string[] {
  const problems = PAGE_WIDE.filter(([re]) => re.test(code)).map(([, why]) => why);
  const adds = code.match(/\bticker\.add\(/g)?.length ?? 0;
  const removes = code.match(/\bticker\.remove\(/g)?.length ?? 0;
  if (adds > removes) problems.push(`ticker.add ×${adds} but ticker.remove ×${removes}`);
  if (/\bfetch\s*\(/.test(code) || /\bXMLHttpRequest\b/.test(code)) problems.push('network request');
  const plain = code.replace(/['"`]http:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xlink|1999\/xhtml)['"`]/g, "''");
  if (/https?:\/\//i.test(plain)) problems.push('URL in code');
  if (/\b(?:document|window)\.addEventListener\(\s*(['"`])(?!resize\1)/.test(code)) {
    problems.push('listener on document/window: keys go on the focusable root');
  }
  return [...problems, ...scrollerProblems(code)];
}

describe('the guard rules', () => {
  it('needs a scroller in each ScrollTrigger config, through nested objects', () => {
    expect(scrollerProblems('gsap.to(a, { scrollTrigger: { trigger: x } })')).toHaveLength(1);
    expect(scrollerProblems('gsap.to(a, { scrollTrigger: {\n  scroller: s,\n  trigger: x } })')).toEqual([]);
    expect(
      scrollerProblems('ScrollTrigger.create({ snap: { snapTo: "labels" }, end: "}", scroller })'),
    ).toEqual([]);
    expect(scrollerProblems('ScrollTrigger.create({ snap: { snapTo: "labels" } }); const scroller = 1;')).toHaveLength(1);
    expect(scrollerProblems("gsap.to(a, { scrollTrigger: '.box' })")).toHaveLength(1);
  });

  it('reads code, not comments', () => {
    expect(guardProblems(stripComments('// gsap.defaults({ ease: "none" })\n/* fetch(x) */ const a = 1;'))).toEqual([]);
    expect(guardProblems(stripComments('const u = "a//b"; gsap.defaults({})'))).toHaveLength(1);
    expect(stripComments('const u = "a//b"; // tail')).toBe('const u = "a//b"; ');
  });

  it('catches page-wide calls, unpaired ticker listeners and window listeners', () => {
    expect(guardProblems('ScrollTrigger.refresh()')).toHaveLength(1);
    expect(guardProblems('st.refresh(); ScrollTrigger.create({ scroller })')).toEqual([]);
    expect(guardProblems('gsap.ticker.add(f)')).toHaveLength(1);
    expect(guardProblems('gsap.ticker.add(f); gsap.ticker.remove(f)')).toEqual([]);
    expect(guardProblems("window.addEventListener('keydown', f)")).toHaveLength(1);
    expect(guardProblems("window.addEventListener('resize', f)")).toEqual([]);
    expect(guardProblems('const ns = "http://www.w3.org/2000/svg"')).toEqual([]);
  });
});

describe('createLive', () => {
  it('drops finished animations and kills the rest', () => {
    const live = createLive();
    const done = gsap.to({ x: 0 }, { x: 1, duration: 0.1 });
    done.progress(1);
    live.add(done);
    expect(done.parent).toBeFalsy();
    const running = live.add(gsap.to({ x: 0 }, { x: 1, duration: 10 }));
    expect(live.size).toBe(1);
    live.kill();
    expect(running.parent).toBeFalsy();
    expect(live.size).toBe(0);
  });
});

const root = join(import.meta.dirname, '../packages/gsap/examples');
const showcaseFiles = exampleSources('gsap').filter(([name]) =>
  existsSync(join(root, name.split('/')[0]!, 'showcase.ts')),
);

describe.runIf(showcaseFiles.length > 0)('gsap showcases', () => {
  it.each(showcaseFiles)('%s', (_name, src) => {
    expect(guardProblems(stripComments(src))).toEqual([]);
  });
});
