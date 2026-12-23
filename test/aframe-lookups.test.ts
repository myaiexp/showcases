// A-Frame examples look entities up in their scene with q() and qa(), so a wrong selector throws
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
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
