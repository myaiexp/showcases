// Quickdraw examples stay offline, free their boards, leave the page alone
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Empties quoted strings, so a caption such as 'setTool(text)' is not taken for a call. */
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

const sharedDir = join(import.meta.dirname, '../packages/quickdraw/shared');
const shared: [string, string][] = readdirSync(sharedDir)
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(sharedDir, f), 'utf8')]);
const examples = exampleSources('quickdraw');

/**
 * Boards, images and peers are all made in the page. BroadcastChannel stays in the browser (same
 * origin, no network), so the sync examples may use it; sockets, workers and fetches may not. The
 * corner mark's link is the engine's own markup, not a URL in our code.
 */
describe('Quickdraw examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:|blob:)/);
  });
});

describe('Quickdraw examples clean up through the stage', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const args of callArgs(code, 'addEventListener')) {
      expect(args, 'DOM listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    // A board left alive keeps its ResizeObserver, font listener and canvases after the card goes.
    const boards = code.match(/\bcreateQuickdraw\s*\(|\bnew\s+Editor\s*\(/g)?.length ?? 0;
    const owned = code.match(/\.own\(\s*(?:createQuickdraw\s*\(|new\s+Editor\s*\()/g)?.length ?? 0;
    expect(owned, 'wrap every createQuickdraw / new Editor in stage.own(...)').toBe(boards);
    if (/\bnew\s+BroadcastChannel\b/.test(code)) expect(code, 'close the BroadcastChannel on dispose').toMatch(/\.close\(\)/);
    if (/\bcreateObjectURL\b/.test(code)) expect(code, 'revoke object URLs on dispose').toMatch(/\brevokeObjectURL\b/);
    if (name.endsWith('/main.ts')) {
      expect(code, 'mount returns stage.dispose (or a cleanup that calls it)').toMatch(/stage\.dispose/);
    }
  });
});

describe('Quickdraw cards leave the page alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const raw = strip(src);
    const code = noStrings(raw);
    // The text and note tools open a focused textarea on release, stealing the page's focus.
    if (/\bcreateGhost\s*\(/.test(code)) {
      expect(raw, 'a scripted pointer never picks the text or note tool').not.toMatch(/setTool\(\s*['"](text|note)['"]/);
      expect(raw, 'a scripted pointer never presses T or N').not.toMatch(/\.key\(\s*['"][tTnN]['"]/);
      expect(raw, 'scripted ⌘C / ⌘X / ⌘V would touch the clipboard').not.toMatch(/\.key\(\s*['"][cCxXvV]['"]\s*,\s*\{[^}]*meta/);
    }
    // Clipboard, file pickers and downloads need a person; a card must never reach them.
    expect(code, 'no clipboard or file picker calls from code').not.toMatch(/\.(copySelection|pasteFromClipboard|pickImage)\s*\(/);
    // Page-wide storage: namespaced keys only, and never written from a card.
    for (const m of raw.matchAll(/localStorage\.(setItem|getItem|removeItem)\(\s*([^,)]+)/g)) {
      expect(m[2], 'localStorage keys start with showcases-quickdraw').toMatch(/^(['"`]showcases-quickdraw|[A-Z_]+$|\w+$)/);
    }
    if (/localStorage\.setItem/.test(code)) expect(code, 'guard localStorage writes with stage.preview').toMatch(/\bpreview\b/);
  });
});
