// number-flow examples stay offline, free what they start and leave page-wide state alone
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
  for (const m of code.matchAll(new RegExp(`\\b${name}\\(`, 'g'))) {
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

const pkgDir = join(import.meta.dirname, '../packages/number-flow');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('number-flow');
const styles: [string, string][] = readdirSync(join(pkgDir, 'examples')).flatMap((slug) => {
  try {
    return [[`${slug}/style.css`, readFileSync(join(pkgDir, 'examples', slug, 'style.css'), 'utf8')] as [string, string]];
  } catch {
    return [];
  }
});

describe('number-flow examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    // The docs' "import 'https://esm.sh/number-flow'" line is for pages without a bundler.
    // The SVG namespace is a URL that is never fetched.
    const urls = code.replace(/['"`]http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)['"`]/g, "''");
    expect(urls).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:|blob:)/);
  });

  it.each(styles)('%s', (_name, css) => {
    expect(css).not.toMatch(/url\(\s*['"]?(?!data:)/);
    expect(css).not.toMatch(/@font-face|@import/);
  });
});

describe('number-flow examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const args of callArgs(code, 'addEventListener')) {
      expect(args, 'listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    expect(code, 'elements go in stage.root, which the stage removes').not.toMatch(
      /document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/,
    );
    if (name.endsWith('/main.ts')) {
      expect(code, 'mount returns stage.dispose (or a cleanup that calls it)').toMatch(/stage\.dispose/);
    }
  });
});

describe('number-flow examples leave page-wide state alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'defaultProps is shared by every card: set props per element').not.toMatch(/\.defaultProps\b/);
    expect(code, 'define elements with number-flow’s define(), which skips taken names').not.toMatch(
      /customElements\.define\s*\(/,
    );
  });

  it('every element an example defines has a unique nf- name', () => {
    const seen = new Map<string, string>();
    for (const [name, src] of examples) {
      for (const args of callArgs(strip(src), 'define')) {
        const m = /^\s*['"`]([^'"`]+)['"`]/.exec(args);
        expect(m, `${name}: define() needs a literal element name`).not.toBeNull();
        const tag = m![1]!;
        expect(tag, `${name}: '${tag}' must start with nf-`).toMatch(/^nf-[a-z0-9-]+$/);
        expect(seen.get(tag), `${name}: '${tag}' is already defined in ${seen.get(tag)}`).toBeUndefined();
        seen.set(tag, name);
      }
    }
  });

  it.each(examples)('%s imports the elements it creates', (_name, src) => {
    // Without its own import an example would lean on another card having defined the element.
    const code = strip(src);
    if (/createElement\(\s*['"]number-flow['"]/.test(code)) expect(code).toMatch(/from\s+['"]number-flow['"]|import\s+['"]number-flow['"]/);
    if (/createElement\(\s*['"]number-flow-group['"]/.test(code)) expect(code).toMatch(/import\s+['"]number-flow\/group['"]/);
  });
});
