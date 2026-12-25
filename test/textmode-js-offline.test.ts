// textmode.js examples stay offline, hand every sketch to the stage, and animate only through it
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
import { emptyStrings, stripComments } from './source-text.ts';

const sharedDir = join(import.meta.dirname, '../packages/textmode-js/shared');
const shared: [string, string][] = readdirSync(sharedDir)
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(sharedDir, f), 'utf8')]);
const examples = exampleSources('textmode-js');

/** The loaders that take a URL or path: in this gallery only `data:` literals or bundled imports. */
const LOADER = /\b(loadImage|loadVideo|loadFont|loadTileset|loadFigFont|createMaterialShader|createShader)\s*\(\s*(['"`])([^'"`]*)\2/g;

describe('textmode.js examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = stripComments(src);
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b/);
    expect(code).not.toMatch(/\bnew\s+(WebSocket|EventSource)\b/);
    expect(code).not.toMatch(/https?:\/\/(?!www\.w3\.org\/)/i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:|blob:)/);
    for (const m of code.matchAll(LOADER)) {
      // A shader source string is not a path; anything that looks like a file must be data:.
      const arg = m[3]!;
      if (m[1] === 'createMaterialShader' || m[1] === 'createShader') {
        expect(arg, `${m[1]}() is given GLSL source, not a file path`).not.toMatch(/\.(frag|vert|glsl)$/);
      } else {
        expect(arg, `${m[1]}('${arg.slice(0, 40)}') loads a data: URL or a bundled import`).toMatch(/^data:/);
      }
    }
  });
});

/**
 * The non-ASCII glyphs of textmode.js 0.19.0's default font (UrsaFont, a 256-glyph code page 437
 * set), read from `t.font.characters` in the browser. A character outside it draws as nothing
 * or as a wrong glyph, so a glyph literal the example draws must come from here (or from ASCII),
 * unless the example loads its own font or tileset. The middle dot is left out: it renders garbled.
 */
const DEFAULT_FONT_EXTRA =
  '☺☻♥♦♣♠•◘○◙♂♀♪♫☼►◄↕‼¶§▬↨↑↓→←∟↔▲▼⌂ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙√ⁿ²■□';
/** String literals passed to the calls that draw glyphs, or held in an UPPER_CASE constant. */
const GLYPH_LITERAL =
  /\b(?:char|createGlyphRamp|characters|print|figText)\s*\(\s*(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1|\bconst\s+[A-Z][A-Z0-9_]*\s*=\s*(['"`])((?:(?!\3)[^\\\n]|\\.)*)\3/g;
const OWN_FONT = /\b(loadFont|loadTileset|fontSource|loadFigFont|parseFigFont)\b/;

describe('textmode.js examples draw only glyphs the default font has', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = stripComments(src);
    if (OWN_FONT.test(code)) return;
    for (const m of code.matchAll(GLYPH_LITERAL)) {
      const text = (m[2] ?? m[4] ?? '').replace(/\[\/?[a-z]+(=[^\]]*)?\]/g, '');
      const missing = [...new Set([...text].filter((c) => c > '~' && !DEFAULT_FONT_EXTRA.includes(c)))];
      expect(missing.join(''), `glyphs missing from the default font in ${m[0].slice(0, 50)}`).toBe('');
    }
  });
});

/**
 * A sketch that is never destroyed keeps its WebGL context (browsers cap them at ~16), its draw
 * loop and its window key listeners; a bare animation frame or timer outlives the card.
 */
describe('textmode.js examples clean up', () => {
  it.each(examples)('%s', (name, src) => {
    const code = emptyStrings(stripComments(src));
    for (const m of code.matchAll(/\btextmode\.create\s*\(/g)) {
      const before = code.slice(Math.max(0, m.index - 30), m.index);
      expect(before, `textmode.create() at ${m.index} is stage.own()'d`).toMatch(/stage\.own\(\s*$/);
    }
    expect(code, 'animate with t.draw or stage.frame, not requestAnimationFrame').not.toMatch(
      /\brequestAnimationFrame\s*\(/,
    );
    expect(code, 'time with stage.every/after, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window.setInterval/setTimeout outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    expect(code, 'textmode appends to document.body only until stage.own() moves it').not.toMatch(
      /document\.body\.(append|appendChild)\s*\(/,
    );
    if (name.endsWith('/main.ts')) {
      expect(code, 'mount returns stage.dispose (or a cleanup that calls it)').toMatch(/stage\.dispose/);
    }
  });
});

/**
 * textmode 0.19 sizes the grid from the backing store, so on a 2x screen a bare `fontSize: 14` draws
 * 7px cells. Fill-mode showcases are left out: they pass `stage.fontSize()` through helpers of their own.
 */
describe('textmode.js examples size their cells in CSS pixels', () => {
  it.each(examples.filter(([name, src]) => name.endsWith('main.ts') && !/\bfill: true\b/.test(src)))('%s', (_name, src) => {
    const code = emptyStrings(stripComments(src));
    for (const m of code.matchAll(/(?:\bfontSize:|(?<!\bstage)\.fontSize\()\s*(?!\))(.{0,30})/g)) {
      expect(m[1], 'pass font sizes through stage.fontSize()').toMatch(/^stage\.fontSize\(/);
    }
  });
});

/** textmode.export.js puts its export panel on document.body, where it would float over the gallery. */
describe('textmode.js export examples', () => {
  const exporters = [...examples, ...shared].filter(([, src]) => /\bExportPlugin\b/.test(stripComments(src)));

  it('exist', () => {
    expect(exporters).not.toEqual([]);
  });

  it.each(exporters)('%s hides the export panel as soon as the sketch exists', (_name, src) => {
    expect(stripComments(src)).toMatch(/ExportPlugin\][^;]*;\s*t\.exportOverlay\.hide\(\)/);
  });
});
