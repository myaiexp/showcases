// Blockly examples stay offline, free what they start, leave registries alone
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Empties quoted strings, so a caption such as 'fetch(url)' is not taken for a call. */
const noStrings = (src: string): string => src.replace(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g, "''");

/** The argument text of every `name(...)` call, matched to its closing parenthesis. */
function callArgs(code: string, name: string): string[] {
  const out: string[] = [];
  for (const m of code.matchAll(new RegExp(`(?<![\\w$])${name.replace(/\./g, '\\.')}\\(`, 'g'))) {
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

/**
 * Block types an example defines: `Blocks['x'] =`, and every JSON object with a `type` and a
 * `message0` at the same depth (a definition for defineBlocksWithJsonArray and friends).
 */
export function definedTypes(code: string): string[] {
  const out = new Set<string>();
  for (const m of code.matchAll(/\bBlocks(?:\[\s*['"](\w+)['"]\s*\]|\.(\w+))\s*=(?!=)/g)) out.add((m[1] ?? m[2])!);
  for (const m of code.matchAll(/['"]?type['"]?\s*:\s*['"](\w+)['"]/g)) {
    let depth = 0;
    let own = '';
    for (let i = m.index + m[0].length; i < code.length && depth >= 0; i++) {
      const c = code[i];
      if (c === '{' || c === '[') depth++;
      else if (c === '}' || c === ']') depth--;
      else if (depth === 0) own += c;
    }
    if (/\bmessage0\b/.test(own)) out.add(m[1]!);
  }
  return [...out];
}

const blocklyDir = dirname(createRequire(import.meta.url).resolve('blockly'));
const blocksSrc = readFileSync(join(blocklyDir, 'blocks_compressed.js'), 'utf8');
const BUILT_IN = new Set([
  ...[...blocksSrc.matchAll(/\btype:"([a-z_0-9]+)"/g)].map((m) => m[1]!),
  ...[...blocksSrc.matchAll(/\.([a-z]+_[a-z_0-9]+)=(?:\{init|Object\.assign)/g)].map((m) => m[1]!),
]);
const MSG_KEYS = new Set(
  [...readFileSync(join(blocklyDir, 'msg', 'en.js'), 'utf8').matchAll(/Blockly\.Msg\["(\w+)"\]|\bmessages\["(\w+)"\]/g)].map(
    (m) => (m[1] ?? m[2])!,
  ),
);

const pkgDir = join(import.meta.dirname, '../packages/blockly');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('blockly');
const mains = examples.filter(([name]) => name.endsWith('/main.ts'));
/** Every example folder's sources joined, for rules that pair calls across its files. */
const folders = new Map<string, string>();
for (const [name, src] of examples) {
  const slug = name.split('/')[0]!;
  folders.set(slug, `${folders.get(slug) ?? ''}\n${strip(src)}`);
}
const styles: [string, string][] = readdirSync(join(pkgDir, 'examples')).flatMap((slug) => {
  try {
    return [[`${slug}/style.css`, readFileSync(join(pkgDir, 'examples', slug, 'style.css'), 'utf8')] as [string, string]];
  } catch {
    return [];
  }
});

describe('blockly test fixtures', () => {
  it('reads the built-in block types and English messages', () => {
    for (const t of ['controls_if', 'text_print', 'procedures_defnoreturn', 'lists_create_with', 'math_number']) {
      expect(BUILT_IN.has(t), t).toBe(true);
    }
    expect(MSG_KEYS.has('ADD_COMMENT')).toBe(true);
  });
  it('finds block definitions', () => {
    const src = `defineBlocksWithJsonArray([{ type: 'a_b', message0: '%1', args0: [{ type: 'field_input', name: 'X' }] }]);
      Blockly.Blocks['c_d'] = { init() {} }; const t = { kind: 'block', type: 'controls_if' };`;
    expect(definedTypes(src).sort()).toEqual(['a_b', 'c_d']);
  });
});

describe('blockly examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    const urls = code
      .replace(/['"`]http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)['"`]/g, "''")
      .replace(/['"`]https:\/\/example\.com[^'"`]*['"`]/g, "''");
    expect(urls).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
  });

  it.each(examples)('%s takes media from stage.options', (_name, src) => {
    expect(strip(src), 'media comes from ...stage.options (the local blockly-media folder)').not.toMatch(/\bmedia\s*:/);
  });

  it.each(styles)('%s', (_name, css) => {
    expect(css).not.toMatch(/url\(\s*['"]?(?!data:)/);
    expect(css).not.toMatch(/@font-face|@import/);
  });
});

describe('blockly examples free what they start', () => {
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
    const created = (code.match(/\b(Blockly\.inject|inject|new\s+(Blockly\.)?WorkspaceSvg)\s*\(/g) ?? []).length;
    const owned = (code.match(/\bown\(\s*(Blockly\.inject|inject|new\s+(Blockly\.)?WorkspaceSvg)\s*\(/g) ?? []).length;
    expect(owned, 'every Blockly.inject(...) is wrapped in stage.own(...), which disposes it').toBe(created);
    if (name.endsWith('/main.ts')) {
      expect(code, 'mount returns stage.dispose (or a cleanup that calls it)').toMatch(/stage\.dispose/);
    }
    expect(code, 'set text with textContent').not.toMatch(/\.(innerHTML|outerHTML)\s*=/);
    expect(code, 'no eval: run generated code in JS-Interpreter').not.toMatch(/\beval\s*\(|\bnew\s+Function\b/);
  });

  it.each(mains)('%s spreads stage.options into every workspace', (_name, src) => {
    const code = noStrings(strip(src));
    for (const args of [...callArgs(code, 'Blockly.inject'), ...callArgs(code, 'inject')]) {
      expect(args, 'Blockly.inject(stage.root, { ...stage.options, … }): media, theme, sounds').toMatch(/\.\.\.stage\.options\b/);
    }
  });
});

describe('blockly examples leave page-wide state alone', () => {
  it.each([...folders])('%s', (_slug, code) => {
    for (const reg of ['ContextMenuRegistry.registry', 'ShortcutRegistry.registry', 'serialization.registry']) {
      const n = (code.match(new RegExp(`${reg.replace(/\./g, '\\.')}\\.register\\(`, 'g')) ?? []).length;
      if (n > 0) {
        expect(code, `${reg}.register is page-wide: unregister on dispose`).toMatch(
          new RegExp(`${reg.replace(/\./g, '\\.')}\\.unregister\\(`),
        );
      }
    }
    expect(code, 'setLocale changes every workspace on the page').not.toMatch(/\bsetLocale\s*\(/);
    expect(code, 'Css.register is page-wide: use the scoped style.css').not.toMatch(/\bCss\.register\s*\(/);
    expect(code, 'Blockly.dialog handlers are page-wide').not.toMatch(/\bdialog\.set(Alert|Confirm|Prompt|ToastNotification)\s*\(/);
    if (/\bEvents\.disable\s*\(/.test(code)) {
      expect(code, 'Events.disable is page-wide: Events.enable in finally').toMatch(/finally[\s\S]*Events\.enable\s*\(/);
    }
    for (const m of code.matchAll(/\bMsg(?:\[\s*['"](\w+)['"]\s*\]|\.(\w+))\s*=(?!=)/g)) {
      const key = (m[1] ?? m[2])!;
      expect(MSG_KEYS.has(key), `Blockly.Msg.${key} is a built-in message: changing it relabels every workspace`).toBe(false);
    }
    const shared = /\b(javascript|python|lua|dart|php)Generator\.(STATEMENT_PREFIX|STATEMENT_SUFFIX|INFINITE_LOOP_TRAP|INDENT|COMMENT_WRAP)\s*=(?!=)/;
    if (shared.test(code)) {
      expect(code, 'settings on a shared generator are restored in finally around one workspaceToCode').toMatch(/\bfinally\b/);
    }
  });

  it('no two examples define the same block type, and none redefines a built-in one', () => {
    const owner = new Map<string, string>();
    for (const [slug, code] of folders) {
      for (const type of definedTypes(code)) {
        expect(BUILT_IN.has(type), `${slug} redefines the built-in block ${type}`).toBe(false);
        const prev = owner.get(type);
        expect(prev, `${slug} and ${prev} both define the block type ${type}`).toBeUndefined();
        owner.set(type, slug);
      }
    }
  });
});
