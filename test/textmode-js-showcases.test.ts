// textmode.js showcases fill their stage, keep keys on their root and clean up their listeners
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
import { stripComments } from './source-text.ts';

/** Every rule one source file (comments stripped) breaks. */
export function fileProblems(code: string): string[] {
  const problems: string[] = [];
  if (/\b(?:document|window)\.addEventListener\(/.test(code)) {
    problems.push('listener on document/window: listen on stage.root');
  }
  for (const m of code.matchAll(/\.addEventListener\(/g)) {
    const call = code.slice(m.index, m.index + 400);
    let depth = 0;
    let end = call.length;
    for (let i = call.indexOf('('); i < call.length; i++) {
      if (call[i] === '(') depth++;
      else if (call[i] === ')' && --depth === 0) {
        end = i;
        break;
      }
    }
    if (!/\bsignal\b/.test(call.slice(0, end))) problems.push(`listener without a signal: ${call.slice(0, 50)}`);
  }
  // textmode's key events listen on window, so every mounted sketch would hear the page's typing.
  for (const m of code.matchAll(/\.(keyPressed|keyReleased|keyTyped|isKeyPressed)\s*\(/g)) {
    problems.push(`textmode key API ${m[1]}(): listen for keydown on stage.root`);
  }
  if (/URL\.createObjectURL\(/.test(code) && !/URL\.revokeObjectURL\(/.test(code)) {
    problems.push('object URL never revoked');
  }
  return problems;
}

/** Problems with one showcase folder as a whole: its entry point. */
export function folderProblems(files: Record<string, string>): string[] {
  const main = files['main.ts'];
  if (!main) return ['no main.ts'];
  const problems: string[] = [];
  if (!/\bcreateStage\([^)]*\bfill:\s*true\b/.test(main)) problems.push('main.ts does not call createStage(…, { fill: true })');
  if (!/return\s+stage\.dispose\b/.test(main)) problems.push('main.ts does not return stage.dispose');
  return problems;
}

describe('the guard rules', () => {
  it('catches page listeners, listeners without a signal, key APIs and kept object URLs', () => {
    expect(fileProblems("root.addEventListener('keydown', f, { signal: stage.signal })")).toEqual([]);
    expect(fileProblems("root.addEventListener('keydown', f)")).toHaveLength(1);
    expect(fileProblems("window.addEventListener('keydown', f, { signal })")).toHaveLength(1);
    expect(fileProblems('t.keyPressed((e) => go(e))')).toHaveLength(1);
    expect(fileProblems("if (t.isKeyPressed('a')) go()")).toHaveLength(1);
    expect(fileProblems('const u = URL.createObjectURL(b); a.href = u;')).toHaveLength(1);
    expect(fileProblems('const u = URL.createObjectURL(b); a.click(); URL.revokeObjectURL(u);')).toEqual([]);
  });

  it('needs the fill stage and its dispose', () => {
    const main = 'const stage = createStage(el, ctx, { fill: true });\nreturn stage.dispose;';
    expect(folderProblems({ 'main.ts': main })).toEqual([]);
    expect(folderProblems({ 'main.ts': 'const stage = createStage(el, ctx);\nreturn stage.dispose;' })).toHaveLength(1);
    expect(folderProblems({ 'main.ts': 'return () => {}' })).toHaveLength(2);
  });
});

const root = join(import.meta.dirname, '../packages/textmode-js/examples');
const isShowcase = (slug: string): boolean => existsSync(join(root, slug, 'showcase.ts'));
const sources = exampleSources('textmode-js').filter(([name]) => isShowcase(name.split('/')[0]!));
const folders = new Map<string, Record<string, string>>();
for (const [name, src] of sources) {
  const [slug, file] = name.split('/') as [string, string];
  folders.set(slug, { ...folders.get(slug), [file]: src });
}

describe('textmode.js showcase files', () => {
  it('finds the showcases', () => {
    expect(sources.length).toBeGreaterThan(0);
  });

  it.each(sources)('%s', (_name, src) => {
    expect(fileProblems(stripComments(src))).toEqual([]);
  });
});

describe('textmode.js showcase folders', () => {
  it.each([...folders])('%s', (_slug, files) => {
    expect(folderProblems(files)).toEqual([]);
  });
});
