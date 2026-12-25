// A bar centred with left: 50% must set its width, or the browser gives it only the right half to wrap in
import { globSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { stripCssComments } from './source-text.ts';

/** Each rule's innermost selector and its own declarations (nested rules are rules of their own). */
function rules(css: string): { selector: string; body: string }[] {
  return [...stripCssComments(css).matchAll(/([^{};]+)\{(?=([^{}]*))/g)].map((m) => ({ selector: m[1]!.trim(), body: m[2]! }));
}

/**
 * An absolutely positioned box with left: 50% and no width shrinks to fit the space right of its
 * left edge, half the parent, whatever its max-width allows; the translate that centres it comes
 * after layout. A max-width near 100% says the author expected the whole width.
 */
const halved = (body: string): boolean =>
  /(?<![-\w])left:\s*50%/.test(body) &&
  /translate/.test(body) &&
  /max-width:\s*(calc\(100%|9\d%|100%)/.test(body) &&
  !/(?<![-\w])(width|right|inset):/.test(body);

it('finds the trap in a nested rule and passes one with a width', () => {
  const css = (extra: string): string => `[data-example='a/b'] { .bar { left: 50%; transform: translateX(-50%); max-width: calc(100% - 16px);${extra} } }`;
  const hits = (text: string): string[] => rules(text).filter((r) => halved(r.body)).map((r) => r.selector);
  expect(hits(css(''))).toEqual(['.bar']);
  expect(hits(css(' width: max-content;'))).toEqual([]);
});

it('no gallery stylesheet centres a bar in half the width it allows', () => {
  const files = globSync('packages/*/{shared,examples}/**/*.css');
  expect(files.length).toBeGreaterThan(100);
  const found = files.flatMap((f) => rules(readFileSync(f, 'utf8')).filter((r) => halved(r.body)).map((r) => `${f}: ${r.selector}`));
  expect(found).toEqual([]);
});
