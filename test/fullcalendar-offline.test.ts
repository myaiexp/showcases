// FullCalendar examples stay offline, destroy what they start and leave page-wide state alone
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

const pkgDir = join(import.meta.dirname, '../packages/fullcalendar');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('fullcalendar');
const mains = examples.filter(([name]) => name.endsWith('/main.ts'));
const styles: [string, string][] = readdirSync(join(pkgDir, 'examples')).flatMap((slug) => {
  try {
    return [[`${slug}/style.css`, readFileSync(join(pkgDir, 'examples', slug, 'style.css'), 'utf8')] as [string, string]];
  } catch {
    return [];
  }
});
const THEMES = ['monarch', 'forma', 'breezy', 'pulse', 'classic'];

describe('fullcalendar examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    // The SVG namespace is a URL that is never fetched; example.com links are never followed.
    const urls = code
      .replace(/['"`]http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)['"`]/g, "''")
      .replace(/['"`]https:\/\/example\.com[^'"`]*['"`]/g, "''");
    expect(urls).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // A JSON or iCalendar feed is a blob: URL the example made itself.
    expect(code, 'feeds load from a blob: URL made in the example').not.toMatch(/\burl:\s*['"`](?!blob:|https:\/\/example\.com)/);
    expect(code, 'Google Calendar feeds go to the network').not.toMatch(/googleCalendar(ApiKey|Id)\b/);
  });

  it.each(styles)('%s', (_name, css) => {
    expect(css).not.toMatch(/url\(\s*['"]?(?!data:)/);
    expect(css).not.toMatch(/@font-face|@import/);
  });
});

describe('fullcalendar examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const args of callArgs(code, 'addEventListener')) {
      expect(args, 'listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    expect(code, 'elements go in the stage, which removes them').not.toMatch(
      /document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/,
    );
    const created = (code.match(/\bnew\s+(Calendar|Draggable|ThirdPartyDraggable)\s*\(/g) ?? []).length;
    const owned = (code.match(/\bown\(\s*new\s+(Calendar|Draggable|ThirdPartyDraggable)\s*\(/g) ?? []).length;
    expect(owned, 'every new Calendar/Draggable(...) is wrapped in stage.own(...), which destroys it').toBe(created);
    if (name.endsWith('/main.ts')) {
      expect(code, 'mount returns stage.dispose (or a cleanup that calls it)').toMatch(/stage\.dispose/);
    }
  });

  it.each(mains)('%s spreads stage.options into every calendar', (_name, src) => {
    const code = noStrings(strip(src));
    for (const args of callArgs(code, 'new Calendar')) {
      expect(args, 'new Calendar(el, { ...stage.options, … }): dark scheme and the stage height').toMatch(
        /\.\.\.stage\.options\b/,
      );
    }
  });
});

describe('fullcalendar examples leave page-wide state alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = strip(src);
    expect(code, 'globalPlugins and globalLocales reach every calendar on the page').not.toMatch(
      /\bglobal(Plugins|Locales)\b/,
    );
    expect(code, "global.js builds register themselves page-wide: import the module").not.toMatch(
      /['"]fullcalendar\/[^'"]*global(\.js)?['"]/,
    );
    expect(code, 'locales-all registers nothing, but its global build does').not.toMatch(/locales-all\/global/);
    // Palettes declare their colours on :root, so a second palette of one theme repaints every
    // calendar of that theme. shared/setup.ts loads the defaults; others go through stage.palette.
    for (const m of code.matchAll(/import\s+(\w+\s+from\s+)?['"](fullcalendar\/themes\/[^'"]+\.css[^'"]*)['"]/g)) {
      const path = m[2]!;
      if (/\/theme\.css$/.test(path)) continue;
      expect(path, 'palette stylesheets are imported with ?inline and passed to stage.palette()').toMatch(/\?inline$/);
      expect(m[1], 'an ?inline palette is a string for stage.palette()').toBeTruthy();
    }
    expect(code, 'skeleton.css is loaded once by shared/setup.ts').not.toMatch(/fullcalendar\/skeleton\.css/);
    expect(code, 'customElements.define is page-wide and permanent').not.toMatch(/customElements\.define/);
  });

  it.each(mains)('%s imports the stylesheet of every theme it uses', (_name, src) => {
    const code = strip(src);
    for (const theme of THEMES) {
      if (new RegExp(`['"]fullcalendar/themes/${theme}['"]`).test(code)) {
        expect(code, `fullcalendar/themes/${theme} needs fullcalendar/themes/${theme}/theme.css`).toMatch(
          new RegExp(`['"]fullcalendar/themes/${theme}/theme\\.css['"]`),
        );
      }
    }
  });

  it.each(examples)('%s injects HTML only from literals', (_name, src) => {
    const code = strip(src);
    expect(code, 'build injected content with { domNodes } or text: { html } takes markup').not.toMatch(
      /\bhtml:(?!\s*['"])/,
    );
    expect(code, 'set text with textContent').not.toMatch(/\.(innerHTML|outerHTML)\s*=/);
  });
});
