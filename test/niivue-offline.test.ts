// NiiVue examples stay offline, free every viewer they start and never download in cards
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Empties quoted strings, so a caption such as 'fetch(url)' is not taken for a call. */
const noStrings = (src: string): string => src.replace(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g, "''");

/** The argument text of every `name(...)` call, matched to its closing parenthesis. */
function callArgs(code: string, name: string): string[] {
  const out: string[] = [];
  for (const m of code.matchAll(new RegExp(`\\b${name.replace('.', '\\.')}\\(`, 'g'))) {
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < code.length && depth > 0; i++) {
      if (code[i] === '(') depth++;
      else if (code[i] === ')') depth--;
    }
    out.push(code.slice(start, i - 1));
  }
  return out;
}

const pkgDir = join(import.meta.dirname, '../packages/niivue');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('niivue');

describe('niivue examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // Every image, mesh, shader and connectome comes from shared/ (MNI152 or a generated file).
    expect(code, 'loaded urls come from shared/ helpers, never a literal').not.toMatch(/\burl:\s*['"`]/);
    expect(code, 'the *FromUrl loaders take shared/ urls, never a literal').not.toMatch(/FromUrl\(\s*['"`]/);
  });
});

describe('niivue examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.spin/every/frame, not requestAnimationFrame').not.toMatch(
      /\brequestAnimationFrame\s*\(/,
    );
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const args of callArgs(code, 'addEventListener')) {
      expect(args, 'listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    expect(code, 'elements go in the stage, which removes them').not.toMatch(
      /document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/,
    );
    const created = (code.match(/\bnew\s+Niivue\s*\(/g) ?? []).length;
    const owned = (code.match(/\bown\(\s*new\s+Niivue\s*\(/g) ?? []).length;
    expect(owned, 'every new Niivue(...) is wrapped in stage.own(...), which frees its WebGL context').toBe(created);
    for (const args of callArgs(code, 'new Niivue')) {
      expect(args, 'every Niivue spreads ...stage.options first').toMatch(/^\s*\{\s*\.\.\.stage\.options\b/);
    }
    if (name.endsWith('/main.ts') && created > 0) {
      expect(code, 'main.ts returns stage.dispose').toMatch(/return\s+stage\.dispose\b/);
    }
  });

  it.each(examples)('%s downloads only from a full-view button', (_name, src) => {
    const code = noStrings(strip(src));
    // saveImage, saveScene, saveDocument and saveHTML start a file download.
    for (const m of code.matchAll(/\bnv\w*\.(saveImage|saveScene|saveDocument|saveHTML)\s*\(/g)) {
      const before = code.slice(Math.max(0, m.index - 400), m.index);
      expect(before, `${m[1]} runs in a stage.button onClick`).toMatch(/stage\.button\(/);
    }
  });
});

describe('niivue examples leave page-wide state alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = noStrings(strip(src));
    // registerLoader writes a module-wide registry every Niivue on the page reads.
    expect(code, 'register loaders per instance with nv.useLoader').not.toMatch(/(?<![.\w])registerLoader\s*\(/);
  });
});
