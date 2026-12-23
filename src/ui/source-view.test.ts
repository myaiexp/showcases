// @vitest-environment happy-dom
// renderSources: one tab per file, each highlighted by its own grammar, with the source kept as text

import { beforeEach, describe, expect, it } from 'vitest';
import type { SourceFile } from '../registry.ts';
import { renderSources } from './source-view.ts';

const IMG = '<img src=x onerror=alert(1)>';

/** One file per grammar, and a token selector that only that file's own grammar produces. */
const FILES: (SourceFile & { token: string })[] = [
  { name: 'main.ts', code: `const label: string = '${IMG}';`, token: '.token.builtin' },
  { name: 'style.css', code: `/* ${IMG} */\n.box { color: red; }`, token: '.token.selector' },
  { name: 'index.html', code: `<p class="box">hi</p>\n${IMG}`, token: '.token.tag .token.attr-name' },
  { name: 'main.c', code: `#include <stdio.h>\nchar *s = "${IMG}";`, token: '.token.directive-hash' },
  { name: 'game.h', code: `#define LABEL "${IMG}"`, token: '.token.directive-hash' },
  { name: 'glow.glsl', code: `#define GLOW 1\n// ${IMG}`, token: '.token.directive-hash' },
];

let root: HTMLElement;

beforeEach(() => {
  root = document.createElement('div');
});

const tabs = (): HTMLElement[] => [...root.querySelectorAll<HTMLElement>('.sc-tab')];
const activeTabs = (): (string | null)[] => tabs().filter((t) => t.classList.contains('active')).map((t) => t.textContent);
const shown = (): string | null | undefined => root.querySelector('.sc-code')?.textContent;

describe('renderSources', () => {
  it('opens on the first file, with a tab for each', async () => {
    await renderSources(root, FILES);
    expect(tabs().map((t) => t.textContent)).toEqual(FILES.map((f) => f.name));
    expect(activeTabs()).toEqual(['main.ts']);
    expect(shown()).toBe(FILES[0]?.code);
  });

  it('shows the clicked file and marks only its tab, going forward and back', async () => {
    await renderSources(root, FILES);
    for (const i of [1, 3, 0]) {
      tabs()[i]?.click();
      expect(activeTabs()).toEqual([FILES[i]?.name]);
      expect(shown()).toBe(FILES[i]?.code);
      expect(root.querySelectorAll('code')).toHaveLength(1);
    }
  });

  it.each(FILES)('highlights $name by its own grammar and keeps markup in it as text', async (file) => {
    await renderSources(root, [file]);
    expect(root.querySelector(`code ${file.token}`)).not.toBeNull();
    expect(root.querySelector('img')).toBeNull();
    expect(shown()).toBe(file.code);
  });

  it('renders nothing for an example without source files', async () => {
    await renderSources(root, []);
    expect(root.childNodes).toHaveLength(0);
  });
});
