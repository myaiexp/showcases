// Monaco examples stay offline, free what they create and keep window-wide state in iframes
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
import { callArgs, emptyStrings, stripComments } from './source-text.ts';

const root = join(import.meta.dirname, '../packages/monaco-editor');
const examples = exampleSources('monaco-editor');
const slugOf = (name: string): string => name.split('/')[0]!;
/** Examples whose main.ts passes `frame: true`: they run in an iframe with their own Monaco. */
const framed = new Set(
  examples
    .filter(([name, src]) => name.endsWith('/main.ts') && /\bframe\s*:\s*true\b/.test(stripComments(src)))
    .map(([name]) => slugOf(name)),
);

describe('Monaco examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each(examples)('%s', (_name, src) => {
    const code = stripComments(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|SharedWorker)\b|\bsendBeacon\b/);
    // URIs name models and JSON schemas; only the reserved .example domain may appear, so a
    // schema `uri` can never be one Monaco or a link click would fetch.
    const urls = code.match(/https?:\/\/[^\s'"`)]+/gi) ?? [];
    for (const url of urls) {
      expect(url, 'URLs in examples use the reserved .example domain').toMatch(/^https?:\/\/[a-z0-9.-]+\.example(\/|$)/i);
    }
    expect(code, 'JSON schemas are given inline, never requested').not.toMatch(/\benableSchemaRequest\s*:\s*true\b/);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:|blob:|about:)/);
  });
});

/** Examples about disposing by hand: they create and dispose editors and models themselves. */
const DISPOSE_BY_HAND = new Set(['disposables']);

describe('Monaco examples clean up through the stage', () => {
  it.each(examples)('%s', (name, src) => {
    const code = emptyStrings(stripComments(src));
    const byHand = DISPOSE_BY_HAND.has(slugOf(name));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const { args } of callArgs(code, 'addEventListener')) {
      expect(args, 'DOM listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    // An editor or model left alive keeps its DOM listeners, its URI and its workers' copies.
    for (const fn of ['create', 'createDiffEditor', 'createModel']) {
      const made = code.match(new RegExp(`\\bmonaco\\.editor\\.${fn}\\s*\\(`, 'g'))?.length ?? 0;
      const owned = code.match(new RegExp(`\\.own\\(\\s*monaco\\.editor\\.${fn}\\s*\\(`, 'g'))?.length ?? 0;
      if (byHand) expect(code, 'an example that disposes by hand also disposes on unmount').toMatch(/stage\.onDispose\(/);
      else expect(owned, `wrap every monaco.editor.${fn}(...) in stage.own(...)`).toBe(made);
    }
    // Window-wide event subscriptions outlive every editor; they are disposables to own.
    for (const ev of ['onDidCreateEditor', 'onDidCreateDiffEditor', 'onDidCreateModel', 'onWillDisposeModel', 'onDidChangeModelLanguage', 'onDidChangeMarkers']) {
      const subs = code.match(new RegExp(`\\bmonaco\\.editor\\.${ev}\\s*\\(`, 'g'))?.length ?? 0;
      const owned = code.match(new RegExp(`\\.own\\(\\s*monaco\\.editor\\.${ev}\\s*\\(`, 'g'))?.length ?? 0;
      expect(owned, `wrap monaco.editor.${ev}(...) in stage.own(...)`).toBe(subs);
    }
    if (name.endsWith('/main.ts')) {
      expect(code, 'main.ts exports monacoExample(import.meta.url, …)').toMatch(/export\s+default\s+monacoExample\(\s*import\.meta\.url\b/);
    }
  });
});

/**
 * Monaco keeps one theme, one language registry, one set of providers, one keybinding table
 * and one set of language-service defaults per window. An example in the gallery page that
 * changed them would restyle or re-wire every other card, so those calls need `frame: true`.
 */
const WINDOW_WIDE: [RegExp, string][] = [
  [/\bmonaco\.editor\.(setTheme|defineTheme)\s*\(/, 'setTheme/defineTheme'],
  [/(?<![\w.])theme\s*:/, 'the theme option (it calls setTheme)'],
  [/\bmonaco\.languages\.(register|setMonarchTokensProvider|setTokensProvider|setColorMap|setLanguageConfiguration|onLanguage|onLanguageEncountered)\s*\(/, 'language registrations'],
  [/\bmonaco\.languages\.register\w*Provider\s*\(/, 'providers'],
  [/\bmonaco\.(languages\.)?(typescript|json|css|html)\./, 'language-service defaults'],
  [/\bmonaco\.editor\.(addKeybindingRules?|addCommand|addEditorAction|registerCommand|registerLinkOpener|registerEditorOpener)\s*\(/, 'global commands and keybindings'],
];

describe('Monaco examples keep window-wide state in their own iframe', () => {
  it.each(examples)('%s', (name, src) => {
    if (framed.has(slugOf(name))) return;
    const code = emptyStrings(stripComments(src));
    for (const [re, what] of WINDOW_WIDE) {
      expect(code, `${what} change every editor in the window: pass { frame: true }`).not.toMatch(re);
    }
  });

  it('the stage keeps the gallery page on vs-dark', () => {
    const setup = readFileSync(join(root, 'shared/setup.ts'), 'utf8');
    expect(setup).toMatch(/monaco\.editor\.setTheme\('vs-dark'\)/);
  });
});
