// A-Frame examples read the scene's DOM through shared/dom.ts: q(), qa() and attributeText()
import { describe, expect, it } from 'vitest';
import { exampleSources, packageSources } from './example-sources.ts';
import { stripComments } from './source-text.ts';

/**
 * `stage.scene.querySelector(...) as Entity` hides a null: a mistyped id then shows up later, or
 * never, as something blank. q() names the selector that matched nothing. Examples that teach the
 * DOM call itself write `document.querySelector`, as the docs do.
 */
describe('A-Frame examples look entities up with shared/dom.ts', () => {
  it('has no direct query on stage.scene', () => {
    const found = exampleSources('aframe').flatMap(([file, src]) =>
      (stripComments(src).match(/\bstage\.scene\.querySelector(?:All)?\b[^\n]*/g) ?? []).map((code) => `${file}: ${code}`),
    );
    expect(found, 'use q(stage, selector) or qa(stage, selector)').toEqual([]);
  });
});

/**
 * A-Frame's getAttribute returns a component's parsed data, so reading the text the DOM holds takes a
 * detour. One helper names it, so an example that contrasts the two shows the contrast, not the detour.
 */
describe('A-Frame code reads raw attribute text with attributeText()', () => {
  it('has no other way of reading it outside shared/dom.ts', () => {
    const found = packageSources('aframe')
      .filter(([file]) => file.endsWith('.ts') && file !== 'shared/dom.ts')
      .flatMap(([file, src]) =>
        (stripComments(src).match(/\.getNamedItem\b[^\n]*|\bprototype\.getAttribute\b[^\n]*/g) ?? []).map((code) => `${file}: ${code}`),
      );
    expect(found, 'use attributeText(el, name)').toEqual([]);
  });
});
