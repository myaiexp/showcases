// navcat examples stay offline, free what they start, and leave page-wide navcat state alone
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Empties quoted strings, so a caption such as 'fetch(url)' is not taken for a call. */
const noStrings = (src: string): string => src.replace(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g, "''");

/** The argument text of every `name(...)` call, matched to its closing parenthesis. */
function callArgs(code: string, name: string): { args: string; index: number }[] {
  const out: { args: string; index: number }[] = [];
  for (const m of code.matchAll(new RegExp(`${name}\\(`, 'g'))) {
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < code.length && depth > 0; i++) {
      if (code[i] === '(') depth++;
      else if (code[i] === ')') depth--;
    }
    out.push({ args: code.slice(start, i - 1), index: m.index });
  }
  return out;
}

/** Names a file imports from `module`, e.g. createNavMeshHelper from 'navcat/three'. */
function importsFrom(src: string, module: string): string[] {
  const names: string[] = [];
  const re = new RegExp(`import\\s*(?:type\\s*)?\\{([^}]*)\\}\\s*from\\s*['"]${module.replace('/', '\\/')}['"]`, 'g');
  for (const m of src.matchAll(re)) {
    for (const part of m[1]!.split(',')) {
      const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/).pop()!.trim();
      if (name) names.push(name);
    }
  }
  return names;
}

const pkgDir = join(import.meta.dirname, '../packages/navcat');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('navcat');
const mains = examples.filter(([n]) => n.endsWith('/main.ts'));

describe('navcat examples make no network requests', () => {
  it('finds the examples', () => {
    expect(mains.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(
      /(?<![\w$.])fetch\s*\(|\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker)\b|\bsendBeacon\b/,
    );
    expect(code, 'no remote URLs').not.toMatch(/https?:\/\//i);
    expect(code, 'no protocol-relative URLs').not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // Levels are built in code; loaders would fetch models and textures.
    expect(code, 'no three.js loaders').not.toMatch(/\b\w*Loader\b\s*\(|new\s+\w+Loader\b/);
  });
});

describe('navcat examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.tick, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(
      /(?<![.\w])set(Interval|Timeout)\s*\(/,
    );
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const { args } of callArgs(code, '\\baddEventListener')) {
      expect(args, 'listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    expect(code, 'elements go in the stage, which removes them').not.toMatch(
      /document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/,
    );
    expect(code, 'set text with textContent').not.toMatch(/\.(innerHTML|outerHTML)\s*[+]?=|insertAdjacentHTML/);
    expect(code, 'the stage owns the one renderer and loses its context on cleanup').not.toMatch(
      /\bnew\s+(THREE\.)?WebGL(1|2)?Renderer\b/,
    );
    expect(strip(src), 'a canvas of your own is 2d; WebGL belongs to the stage').not.toMatch(
      /\.getContext\s*\(\s*['"`](webgl|webgl2|experimental-webgl)/,
    );
    const created = (code.match(/\bURL\.createObjectURL\s*\(/g) ?? []).length;
    const revoked = (code.match(/\bURL\.revokeObjectURL\s*\(/g) ?? []).length;
    expect(revoked, 'every blob: url is revoked').toBeGreaterThanOrEqual(created);
    if (name.endsWith('/main.ts')) {
      expect(code, 'main.ts builds on the shared stage').toMatch(/\bcreateStage\(/);
      expect(code, 'main.ts returns stage.dispose').toMatch(/return\s+stage\.dispose\b/);
    }
  });

  it.each(examples)('%s shows or owns every navcat/three helper', (_name, src) => {
    const code = noStrings(strip(src));
    // navcat/three helpers hold GPU geometry and materials: stage.show adds and disposes them.
    const helpers = importsFrom(src, 'navcat/three').filter((n) => /^create\w+Helper$/.test(n));
    for (const helper of helpers) {
      for (const { index } of callArgs(code, `\\b${helper}`)) {
        const before = code.slice(Math.max(0, index - 40), index);
        expect(before, `${helper}(...) goes straight into stage.show( or stage.own(`).toMatch(/\b(show|own)\(\s*$/);
      }
    }
  });

  it.each(examples)('%s saves files only from a full-view button', (_name, src) => {
    const code = noStrings(strip(src));
    for (const m of code.matchAll(/\.download\s*=|\bdownload:/g)) {
      const before = code.slice(Math.max(0, m.index - 600), m.index);
      expect(before, 'the download link is made in a stage.button onClick').toMatch(/stage\.button\(/);
    }
  });
});

describe('navcat examples leave page-wide navcat state alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = noStrings(strip(src));
    // DEFAULT_QUERY_FILTER and ANY_QUERY_FILTER are module singletons every card shares.
    expect(code, 'make your own filter with createDefaultQueryFilter()').not.toMatch(
      /\b(DEFAULT_QUERY_FILTER|ANY_QUERY_FILTER)\s*\.\s*\w+\s*(=(?!=)|\+=|-=|\|=|&=)/,
    );
    expect(code, 'never reassign the shared crowd defaults').not.toMatch(
      /\bDEFAULT_OBSTACLE_AVOIDANCE_PARAMS\s*\.\s*\w+\s*=(?!=)/,
    );
  });
});
