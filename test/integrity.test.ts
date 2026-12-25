// Checks every package, example and comparison on disk against the repo's contracts
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { stripCssComments } from './source-text.ts';
import { CATEGORIES, SHOWCASES } from '../src/types.ts';
import { packageSources } from './example-sources.ts';
import { NETWORK_ALLOWLIST, networkProblems } from './network-allowlist.ts';
import { networkUses } from './network-use.ts';
import { packedWrites } from './packed-writes.ts';
import { sameBranches } from './same-branches.ts';
import { ternaryTables } from './ternary-tables.ts';
import { isScopedCss, loadPackage, packageSlugs, sourceUrls } from './tree.ts';
import { docsProblems, trackedFiles } from './vendored-docs.ts';

const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
/** What a hand-written header starts with: the GLB magic number, or RIFF as a string or a number. */
const FORMAT_MAGIC = /0x46546[cC]67|(['"`])RIFF(?:\1|\S{4}WAVE)|0x52494646|0x46464952/;
/** The stage chrome's control bar style, or a control wrapper that only fills in label and signal. */
const PASTED_STAGE = /flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px|\{ \.\.\.\w+, label, signal\b/;
/** A promise kept in a module's own variable or map, or started as the module loads: a failure stays until reload. */
const KEPT_PROMISE =
  /^(?:export )?(?:let \w+: Promise<.*>(?: \| (?:null|undefined)\b|;)|const \w+ = (?:new Map<.*\bPromise<|(?:Promise\.all\(|new Promise\b|import\()))|^\s+let \w+: Promise<.*> \| null = null;[^}]*\?\?=/m;
/** d2's engine replaces a stuck worker, so it clears its promise from outside the load as well. */
const KEEPS_ITS_OWN = new Set(['d2/shared/engine.ts']);
const hostOf = (url: string): string => new URL(url).host.replace(/^www\./, '');

/** The 300-line cap and header line hold for CSS too; the repo's edit guard only sees code files. */
function expectCssFileRules(css: string, text: string): void {
  expect(text.split('\n').length, `${css}: at most 300 lines, split the file`).toBeLessThanOrEqual(300);
  expect(text.trimStart().startsWith('/*'), `${css}: open with a /* header */ line saying what it styles`).toBe(true);
}

describe.each(packageSlugs())('package %s', async (slug) => {
  const pkg = await loadPackage(slug);
  const { def } = pkg;

  it('has a valid slug, category, date and docs sections', () => {
    expect(slug).toMatch(SLUG);
    expect(CATEGORIES).toContain(def.category);
    expect(def.added).toMatch(DATE);
    expect(def.sections.length).toBeGreaterThan(0);
    expect(new Set(def.sections).size).toBe(def.sections.length);
  });

  it('keeps "Showcase" out of its docs sections: showcases are their own kind (showcase.ts)', () => {
    for (const s of def.sections) expect(s.toLowerCase(), `section "${s}"`).not.toMatch(/^showcases?$/);
  });

  it('names its npm package, or the install line of a package not on npm (one of the two)', () => {
    expect(Boolean(def.npm?.trim()) !== Boolean(def.install?.trim()), 'set exactly one of npm and install').toBe(true);
  });

  it('vendors docs only from official hosts', () => {
    const official = new Set([def.homepage, def.docsUrl, def.repo].map(hostOf));
    for (const url of sourceUrls(pkg.source)) {
      expect(official, `${url} is not on ${[...official].join(', ')}`).toContain(hostOf(url));
    }
  });

  it('keeps vendored files as fetched, or out of git when the licence forbids republishing', () => {
    const docs = join(pkg.dir, 'docs');
    expect(docsProblems(docs, pkg.source, pkg.manifest, trackedFiles(docs))).toEqual([]);
  });

  it('sends nothing over the network, except the uses test/network-allowlist.ts explains', () => {
    const found = packageSources(slug).flatMap(([file, text]) => networkUses(file, text).map((use) => ({ file, ...use })));
    expect(networkProblems(found, NETWORK_ALLOWLIST[slug] ?? [])).toEqual([]);
  });

  it('takes its seeded random numbers from src/random.ts, not a pasted mulberry32', () => {
    const pasted = packageSources(slug).filter(([, text]) => /0x6d2b79f5|\b1831565813\b/i.test(text));
    expect(pasted.map(([file]) => file), "import { seeded } from '@/random.ts'").toEqual([]);
  });

  it('calls a seeded generator by its name in src/random.ts, never an alias or a second "seeded" or "rng"', () => {
    const renamed = packageSources(slug).filter(([, text]) => /\bseeded\w* as \w|\bfunction (?:seeded|p?rng)\b/.test(text));
    expect(renamed.map(([file]) => file), "import { seeded } from '@/random.ts'; name a generator of your own for what differs").toEqual([]);
  });

  it('builds its stage chrome and control wrappers from src/stage and src/ui, not a pasted copy', () => {
    const pasted = packageSources(slug).filter(([, text]) => PASTED_STAGE.test(text));
    expect(pasted.map(([file]) => file), 'use createChrome (src/stage/chrome.ts) and boundControls (src/ui/bound-controls.ts)').toEqual([]);
  });

  it('loads what a page shares through src/once.ts, which forgets a failed load', () => {
    const kept = packageSources(slug).filter(([file, text]) => KEPT_PROMISE.test(text) && !KEEPS_ITS_OWN.has(`${slug}/${file}`));
    expect(kept.map(([file]) => file), "import { once, onceByKey } from '@/once.ts'").toEqual([]);
  });

  it('gives each state change its own statement, never two in one comma expression', () => {
    const found = packageSources(slug).flatMap(([file, text]) => packedWrites(file, text).map((line) => `${file}:${line}`));
    expect(found, 'use a block body, one statement per line; return a last call whose promise the caller awaits').toEqual([]);
  });

  it('leaves GLB and WAV headers to src/assets, so each format has one writer', () => {
    const writers = packageSources(slug).filter(([, text]) => FORMAT_MAGIC.test(text)).map(([file]) => file);
    expect(writers, 'use packGlb or Glb (src/assets/gltf/) and wavBytes or wavBlob (src/assets/wav.ts)').toEqual([]);
  });

  it('has no ternary whose two branches are the same', () => {
    const found = packageSources(slug).flatMap(([file, text]) => sameBranches(file, text).map((line) => `${file}:${line}`));
    expect(found, 'write the value once, or give the case the value it was meant to have').toEqual([]);
  });

  it('has no ternary chain that looks a string up in a table', () => {
    const found = packageSources(slug).flatMap(([file, text]) => ternaryTables(file, text).map((line) => `${file}:${line}`));
    expect(found, 'use a Record keyed by the type, or a switch where the cases narrow a union').toEqual([]);
  });

  it.each(pkg.examples.map((e) => [e.slug, e] as const))('example %s', (exSlug, ex) => {
    const { meta } = ex;
    expect(exSlug).toMatch(SLUG);
    expect(existsSync(join(ex.dir, 'main.ts'))).toBe(true);
    expect(meta.title.trim()).not.toBe('');
    expect(meta.summary.trim()).not.toBe('');
    expect(meta.added).toMatch(DATE);
    if (ex.kind === 'showcase') {
      expect(meta.section).toBe(SHOWCASES);
      expect(Object.keys(ex.raw), 'showcase.ts has no section or provenance').not.toContain('section');
      expect(Object.keys(ex.raw)).not.toContain('provenance');
    } else {
      expect(def.sections, `section "${meta.section}"`).toContain(meta.section);
    }
    if (meta.provenance === 'pure') expect(meta.docs.length).toBeGreaterThan(0);
    for (const ref of meta.docs) {
      expect(Object.keys(pkg.manifest.files), `docs ref ${ref}`).toContain(ref);
    }
    for (const css of ex.cssFiles) {
      const text = readFileSync(join(ex.dir, css), 'utf8');
      expect(isScopedCss(text, `${slug}/${exSlug}`), `${css} must nest under [data-example]`).toBe(true);
      // CSS nesting has no @keyframes inside a style rule; the minifier fails the build on it.
      expect(text, `${css}: no @keyframes, animate with the library or element.animate()`).not.toMatch(/@keyframes/);
      // Only the production build parses CSS, and there one dangling selector fails the whole site.
      expect(stripCssComments(text), `${css}: a selector list ends in a comma, with no rule`).not.toMatch(/,\s*\}/);
      expectCssFileRules(css, text);
    }
  });

  it('keeps its shared stylesheets short, each with a header line', () => {
    for (const css of globSync('shared/**/*.css', { cwd: pkg.dir })) {
      expectCssFileRules(css, readFileSync(join(pkg.dir, css), 'utf8'));
    }
  });

  it('leads with examples that exist, each named once', () => {
    const slugs = new Set(pkg.examples.map((e) => e.slug));
    const lead = def.lead ?? [];
    for (const s of lead) expect(slugs, `lead → ${s}`).toContain(s);
    expect(new Set(lead).size).toBe(lead.length);
  });

  it('has unique example titles', () => {
    const titles = pkg.examples.map((e) => e.meta.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('points comparisons at examples that exist', () => {
    const slugs = new Set(pkg.examples.map((e) => e.slug));
    for (const { file, def: c } of pkg.comparisons) {
      expect(c.sourceUrl, file).toMatch(/^https?:\/\//);
      for (const ours of c.ours) expect(slugs, `${file} → ${ours}`).toContain(ours);
    }
  });
});

it('allows network uses only for packages that exist', () => {
  const all = packageSlugs('');
  expect(Object.keys(NETWORK_ALLOWLIST).filter((slug) => !all.includes(slug))).toEqual([]);
});
