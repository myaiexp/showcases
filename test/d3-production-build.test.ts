// The built d3 gallery keeps d3-transition, which adds .transition() to selections as it loads
import { expect, it } from 'vitest';
import { buildExample } from './build-example.ts';

// d3 declares itself free of side effects, so a build that sees no d3-transition export used by
// name drops the module, and with it Selection.prototype.transition. pnpm dev never shows it.
it('an example that only calls selection.transition() still gets it', async () => {
  const { code } = await buildExample('d3', 'array-bin');
  expect(code.includes('.transition(')).toBe(true);
  // A boolean, so a failure does not print the whole bundle.
  expect(/\.prototype\.transition\s*=/.test(code), 'the bundle sets Selection.prototype.transition').toBe(true);
});
