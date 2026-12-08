// Univer examples stay offline, free their instances and leave page-wide theme state alone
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
  const re = new RegExp(`\\b${name}\\(`, 'g');
  for (const m of code.matchAll(re)) {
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

const pkgDir = join(import.meta.dirname, '../packages/univer');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('univer');
const styles: [string, string][] = readdirSync(join(pkgDir, 'examples')).flatMap((slug) => {
  const file = join(pkgDir, 'examples', slug, 'style.css');
  try {
    return [[`${slug}/style.css`, readFileSync(file, 'utf8')] as [string, string]];
  } catch {
    return [];
  }
});
/** Each example folder's sources joined, so a rule can look at the whole example. */
const folders = new Map<string, string>();
for (const [name, src] of examples) {
  const slug = name.split('/')[0]!;
  folders.set(slug, `${folders.get(slug) ?? ''}\n${src}`);
}
const framed = (code: string): boolean => /\bframe:\s*true\b/.test(code);

/**
 * Nothing is fetched: data and images are made in code (images as data: URLs). The only
 * URLs allowed are the reserved example.com/.org hosts, as hyperlink targets that open
 * only on a reader's click, and the SVG/XLink namespaces.
 */
describe('Univer examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    expect(code, 'workerURL starts a formula worker from a URL').not.toMatch(/\bworkerURL\b/);
    const urls = code
      .replace(/['"`]http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)['"`]/g, "''")
      .replace(/https:\/\/(www\.)?example\.(com|org)\b/g, '');
    expect(urls, 'only example.com/.org link targets').not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:|blob:)/);
    expect(code, 'Pro packages need a commercial licence').not.toMatch(/@univerjs-pro\//);
    expect(code, 'shared/setup.ts injects Univer CSS').not.toMatch(/@univerjs\/[^'"]+\.css['"]/);
  });

  it.each(styles)('%s', (_name, css) => {
    expect(css).not.toMatch(/url\(\s*['"]?(?!data:)/);
    expect(css).not.toMatch(/@font-face|@import/);
  });
});

describe('Univer examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const args of callArgs(code, 'addEventListener')) {
      expect(args, 'DOM listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    // An instance left alive keeps its render loop, React roots and body portals.
    const made = code.match(/\b(createUniver|new\s+Univer)\s*\(/g)?.length ?? 0;
    const owned = code.match(/\.own\(\s*(createUniver|new\s+Univer)\s*\(/g)?.length ?? 0;
    expect(owned, 'wrap every createUniver/new Univer in stage.own(...)').toBe(made);
    expect(code, 'elements go in a stage pane, which the stage removes').not.toMatch(/document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/);
    if (/\bcreateObjectURL\b/.test(code)) expect(code, 'revoke object URLs on dispose').toMatch(/\brevokeObjectURL\b/);
    if (name.endsWith('/main.ts')) {
      expect(code, 'main.ts exports univerExample(import.meta.url, …)').toMatch(/export\s+default\s+univerExample\(\s*import\.meta\.url/);
    }
  });
});

describe('Univer examples leave page-wide state alone', () => {
  it.each([...folders])('%s', (_slug, src) => {
    const code = strip(src);
    for (const args of callArgs(code, 'createUniver')) {
      // darkMode toggles a class on <html>: one light instance turns every card light.
      if (!framed(code)) expect(args, 'in-page instances pass darkMode: true').toMatch(/\bdarkMode:\s*true\b/);
    }
    for (const preset of ['UniverSheetsCorePreset', 'UniverDocsCorePreset', 'UniverUIPlugin']) {
      for (const args of callArgs(code, preset)) {
        // Autofocus scrolls the gallery page to the card.
        expect(args, `${preset} passes disableAutoFocus: true`).toMatch(/\bdisableAutoFocus:\s*true\b/);
      }
    }
    if (!framed(code)) {
      // The theme is written as CSS variables on :root, page-wide.
      expect(code, 'theme calls need { frame: true }').not.toMatch(/\b(toggleDarkMode|setTheme|registerTheme)\s*\(|\btheme:\s/);
      expect(code, 'darkMode: false needs { frame: true }').not.toMatch(/\bdarkMode:\s*false\b/);
    }
  });
});
