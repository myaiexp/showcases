// Shiki examples stay offline, free what they start and leave the page-wide shorthand highlighter alone
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
import { callArgs, emptyStrings, stripComments } from './source-text.ts';

const SVG_NS = /['"`]http:\/\/www\.w3\.org\/2000\/svg['"`]/g;

const pkgDir = join(import.meta.dirname, '../packages/shiki');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('shiki');

describe('shiki examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  // Sample code inside template strings may show URLs and fetch calls: only live code is checked.
  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = emptyStrings(stripComments(src).replace(SVG_NS, "''"));
    expect(code, 'themes and grammars are bundled chunks').not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|SharedWorker)\b|\bsendBeacon\b/);
    expect(code, 'no URLs outside sample strings').not.toMatch(/https?:\/\//i);
    expect(stripComments(src), 'no CDN imports').not.toMatch(/\bfrom\s*['"]https?:|\bimport\s*\(\s*['"`]https?:/);
    // A string handed to a loader is a request, whatever it holds.
    for (const loader of ['loadWasm', 'import']) {
      for (const { args } of callArgs(stripComments(src), loader)) {
        expect(args, `${loader}() takes a bundled module, never a URL`).not.toMatch(/^\s*['"`](https?:|\/\/)/);
      }
    }
  });
});

describe('shiki examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = emptyStrings(stripComments(src));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const { args } of callArgs(code, 'addEventListener')) {
      expect(args, 'listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    expect(code, 'elements go in the stage, which removes them').not.toMatch(
      /document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/,
    );
    expect(code, "put Shiki's HTML on the page with stage.show, not innerHTML").not.toMatch(
      /\.(innerHTML|outerHTML)\s*[+]?=|insertAdjacentHTML|createContextualFragment|setHTMLUnsafe/,
    );
    // Every highlighter an example creates is freed on cleanup.
    for (const m of code.matchAll(/\bcreateHighlighter(Core)?(Sync)?\s*\(/g)) {
      const before = code.slice(Math.max(0, m.index - 80), m.index);
      expect(before, `${m[0]} inside stage.own(…) so it is disposed`).toMatch(/stage\.own\(\s*(await\s+)?$/);
    }
    if (name.endsWith('/main.ts')) {
      // Examples that touch Monaco go through shikiMonacoExample, which frames them and builds the stage.
      const framed = /\bshikiMonacoExample\(/.test(code);
      expect(code, 'main.ts builds on the shared stage').toMatch(/\bcreateStage\(|\bshikiMonacoExample\(/);
      if (!framed) expect(code, 'main.ts returns stage.dispose').toMatch(/return\s+stage\.dispose\b/);
    }
  });
});

describe('shiki examples leave the shorthand singleton alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = emptyStrings(stripComments(src));
    // The codeToHtml/codeToTokens shorthands share one highlighter across the whole page.
    expect(code, 'never dispose the shared shorthand highlighter').not.toMatch(/getSingletonHighlighter\([^)]*\)[\s\S]{0,40}\.dispose\(/);
    expect(code, 'custom themes and grammars go on an own highlighter').not.toMatch(
      /getSingletonHighlighter\([^)]*\)[\s\S]{0,60}\.load(Theme|Language)(Sync)?\(/,
    );
  });
});

describe('shiki examples keep Monaco and shikiToMonaco in an iframe', () => {
  // shikiToMonaco patches monaco.editor.setTheme and create and defines themes: one set per window.
  it.each(examples.filter(([name]) => name.endsWith('/main.ts')))('%s', (_name, src) => {
    const code = emptyStrings(stripComments(src));
    const touches = /from\s*'(?:@shikijs\/monaco|monaco-editor[^']*)'|\bshikiToMonaco\s*\(/.test(stripComments(src));
    if (touches) expect(code, 'a Monaco example is wrapped in shikiMonacoExample (its own iframe)').toMatch(/export\s+default\s+shikiMonacoExample\(/);
    else expect(code).not.toMatch(/\bshikiMonacoExample\(/);
  });
});
