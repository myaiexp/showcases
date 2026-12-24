// A-Frame examples reach component, utils and `this` members directly, without a cast that hides the call
import { describe, expect, it } from 'vitest';
import { packageSources } from './example-sources.ts';
import { stripComments } from './source-text.ts';

/**
 * `Component` and `Utils` in shared/types.ts have an index signature, so `el.components.sound!.playSound()`
 * type-checks as it stands. `(el.components.sound as unknown as { … })` buries the one call the example
 * teaches. A member worth a precise type is declared once, in shared/types.ts.
 */
const HIDING_CAST = /(?:\.components(?:\.\w+|\[[^\]]+\])!?|\.utils|\bthis)\)?\s+as\s+(?:unknown|never|any|\{)[^\n]*/g;

describe('A-Frame code calls members without casting their owner', () => {
  it('has no cast on a component, on utils or on this', () => {
    const found = packageSources('aframe')
      .filter(([file]) => file.endsWith('.ts'))
      .flatMap(([file, src]) => (stripComments(src).match(HIDING_CAST) ?? []).map((code) => `${file}: ${code}`));
    expect(found, 'call the member directly, or declare its type in shared/types.ts').toEqual([]);
  });
});
