// The built d3 gallery keeps d3-transition, which adds .transition() to selections as it loads
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

/** One example built alone, as a visitor who opens its page first gets it. */
async function builtCode(slug: string): Promise<string> {
  const result = await build({
    root: ROOT,
    configFile: false,
    logLevel: 'error',
    resolve: { alias: { '@/': fileURLToPath(new URL('../src/', import.meta.url)) } },
    build: { write: false, minify: false, rolldownOptions: { input: `${ROOT}packages/d3/examples/${slug}/main.ts`, preserveEntrySignatures: 'strict' } },
  });
  const outputs = (Array.isArray(result) ? result : [result]).flatMap((r) => ('output' in r ? r.output : []));
  return outputs.map((o) => (o.type === 'chunk' ? o.code : '')).join('\n');
}

// d3 declares itself free of side effects, so a build that sees no d3-transition export used by
// name drops the module, and with it Selection.prototype.transition. pnpm dev never shows it.
it('an example that only calls selection.transition() still gets it', async () => {
  const code = await builtCode('array-bin');
  expect(code.includes('.transition(')).toBe(true);
  // A boolean, so a failure does not print the whole bundle.
  expect(/\.prototype\.transition\s*=/.test(code), 'the bundle sets Selection.prototype.transition').toBe(true);
});
