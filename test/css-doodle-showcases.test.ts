// css-doodle showcases clean up after themselves, keep keys on their root and stay offline
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
import { stripComments } from './source-text.ts';

/** Every rule one source file (comments stripped) breaks. */
export function fileProblems(code: string): string[] {
  const problems: string[] = [];
  if (/\b(?:setTimeout|setInterval|requestAnimationFrame)\s*\(/.test(code)) {
    problems.push('bare timer or frame loop: use stage.every/after/wait/frame');
  }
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
  if (/\bfetch\s*\(|\bXMLHttpRequest\b/.test(code)) problems.push('network request');
  if (/@google-font|url\(\s*['"]?https?:/i.test(code)) problems.push('remote font or image');
  const plain = code.replace(/['"`]http:\/\/www\.w3\.org\/[\w/]+['"`]/g, "''");
  if (/https?:\/\//i.test(plain)) problems.push('URL in code');
  return problems;
}

/** Problems with one showcase folder as a whole: its entry point and its addons. */
export function folderProblems(files: Record<string, string>): string[] {
  const problems: string[] = [];
  const main = files['main.ts'];
  if (!main) return ['no main.ts'];
  if (!/\bcreateShowcaseStage\(/.test(main)) problems.push('main.ts does not call createShowcaseStage');
  if (!/return\s+stage\.dispose\b/.test(main)) problems.push('main.ts does not return stage.dispose');
  const all = Object.values(files).join('\n');
  for (const m of all.matchAll(/@use\s*:\s*([^;]+);/g)) {
    for (const name of m[1]!.split(',').map((s) => s.trim())) {
      if (!/^[a-z][\w-]*$/.test(name)) continue;
      if (!all.includes(`@css-doodle/addons/${name}`)) problems.push(`@use: ${name} without its import`);
    }
  }
  return problems;
}

describe('the guard rules', () => {
  it('catches timers, page listeners, listeners without a signal and the network', () => {
    expect(fileProblems('stage.after(10, f)')).toEqual([]);
    expect(fileProblems('setTimeout(f, 10)')).toHaveLength(1);
    expect(fileProblems("root.addEventListener('pointerdown', f, { signal: stage.signal })")).toEqual([]);
    expect(fileProblems("root.addEventListener('pointerdown', f)")).toHaveLength(1);
    expect(fileProblems("document.addEventListener('keydown', f, { signal })")).toHaveLength(1);
    expect(fileProblems('background: @google-font(Lobster);')).toHaveLength(1);
    expect(fileProblems('const ns = "http://www.w3.org/2000/svg"')).toEqual([]);
  });

  it('needs the stage, its dispose, and an import for every addon used', () => {
    const main = "import '@css-doodle/addons/marble';\nconst stage = createShowcaseStage(el, ctx);\nreturn stage.dispose;";
    expect(folderProblems({ 'main.ts': main, 'code.ts': '@use: marble;' })).toEqual([]);
    expect(folderProblems({ 'main.ts': main, 'code.ts': '@use: marble, pigment;' })).toHaveLength(1);
    expect(folderProblems({ 'main.ts': 'return () => {}' })).toHaveLength(2);
  });
});

const root = join(import.meta.dirname, '../packages/css-doodle/examples');
const isShowcase = (slug: string): boolean => existsSync(join(root, slug, 'showcase.ts'));
const sources = exampleSources('css-doodle').filter(([name]) => isShowcase(name.split('/')[0]!));
const folders = new Map<string, Record<string, string>>();
for (const [name, src] of sources) {
  const [slug, file] = name.split('/') as [string, string];
  folders.set(slug, { ...folders.get(slug), [file]: src });
}

describe('css-doodle showcase files', () => {
  it('finds the showcases', () => {
    expect(sources.length).toBeGreaterThan(0);
  });

  it.each(sources)('%s', (_name, src) => {
    expect(fileProblems(stripComments(src))).toEqual([]);
  });
});

describe('css-doodle showcase folders', () => {
  it.each([...folders])('%s', (_slug, files) => {
    expect(folderProblems(files)).toEqual([]);
  });
});
