// Pre-bundles dev dependencies in a process that exits, outside the dev server
// Usage: node scripts/dev/prebundle.ts   (run by scripts/dev/serve.ts, under the repo's heavy-step lock)
import { fileURLToPath } from 'node:url';
import { optimizeDeps, resolveConfig, type Rolldown } from 'vite';
import { depsKey, writeMarker } from './deps-key.ts';

/**
 * Why this exists: bundling every gallery's dependencies takes over 6 GB, and much of the
 * bundler's native memory is not handed back to the OS afterwards. Done inside the dev server, that
 * stays in the server for its whole life. Done here, it ends with this process, and the dev
 * server finds a valid bundle on disk and never bundles.
 *
 * Vite calls optimizeDeps() deprecated because the dev server does it by itself; that is
 * the in-process bundling this avoids. Forced, so a partial bundle left by a server's
 * page-by-page discovery is replaced by one from the full scan.
 */

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

const key = depsKey(ROOT);
/**
 * Vite writes a source map for every bundled dependency and has no option against it. They cost
 * about 2 GB at the peak and 450 MB on disk, to map library code that is not minified anyway.
 * The server serves a dependency without one as it is.
 */
const noSourceMaps = {
  name: 'no-dependency-source-maps',
  outputOptions: (options: Rolldown.OutputOptions): Rolldown.OutputOptions => ({ ...options, sourcemap: false }),
};
const config = await resolveConfig({ root: ROOT }, 'serve');
// Added once the config is resolved: Vite collects optimizer plugin names then, for the hash the
// server checks the bundle by, and the server's config has no such plugin.
const { optimizeDeps: clientDeps } = config.environments['client']!;
clientDeps.rolldownOptions = { ...clientDeps.rolldownOptions, plugins: [clientDeps.rolldownOptions?.plugins, noSourceMaps] };
const warn = config.logger.warn;
config.logger.warn = (msg, opts) => {
  if (!msg.includes('manually calling optimizeDeps is deprecated')) warn(msg, opts);
};

const started = performance.now();
console.log('dev deps: bundling every dependency outside the dev server (about a minute)');
const metadata = await optimizeDeps(config, true);
console.log(`dev deps: ${Object.keys(metadata.optimized).length} bundled in ${Math.round((performance.now() - started) / 1000)}s`);
writeMarker(ROOT, key);
