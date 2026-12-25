// Builds one example alone, as a visitor who opens its page first gets it
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

export interface BuiltExample {
  /** Every chunk's code, unminified. */
  code: string;
  /** Ids of the modules that contributed code. */
  modules: string[];
}

/**
 * A production build of `packages/<pkg>/examples/<slug>/main.ts`, kept in memory. It skips
 * vite.config.ts, whose plugins refuse a build on a small machine, so it suits examples that need
 * none of that file's aliases or plugins beyond `@/`.
 */
export async function buildExample(pkg: string, slug: string): Promise<BuiltExample> {
  const result = await build({
    root: ROOT,
    configFile: false,
    logLevel: 'error',
    resolve: { alias: { '@/': fileURLToPath(new URL('../src/', import.meta.url)) } },
    build: {
      write: false,
      minify: false,
      rolldownOptions: { input: `${ROOT}packages/${pkg}/examples/${slug}/main.ts`, preserveEntrySignatures: 'strict' },
    },
  });
  const chunks = (Array.isArray(result) ? result : [result])
    .flatMap((r) => ('output' in r ? r.output : []))
    .filter((o) => o.type === 'chunk');
  return { code: chunks.map((c) => c.code).join('\n'), modules: chunks.flatMap((c) => Object.keys(c.modules)) };
}
