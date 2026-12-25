// Dev server plugin: under pnpm dev, the server exits rather than bundle inside itself
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { addExtraDep } from './extra-deps.ts';

/**
 * Why this exists: Vite bundles every dependency inside the running server in three cases,
 * and for this repo that is past the dev server's memory cap, with the bundler's memory never
 * handed back:
 *
 * - It starts and rejects the bundle on disk, because its hash of the installed lockfile or
 *   the config differs (idea #9227). Vite puts the hashes it expects on the optimizer before
 *   it reads the bundle, so they are compared here, before it deletes the bundle.
 * - It meets a dependency its bundle lacks. registerMissingImport is what Vite's resolver
 *   calls then, read off the optimizer object, so wrapping it sees every call. The id is
 *   recorded (extra-deps.ts) and the server exits before Vite's 100 ms debounce starts.
 * - It restarts in process: on a change to vite.config.ts or a file it imports, or the `r`
 *   shortcut. With a changed config hash, the restarted server bundles at once, before the
 *   launcher's own poll could stop it. server.restart is called off the server object.
 *
 * Either way pnpm dev (scripts/dev/serve.ts) makes the bundle outside the server and starts
 * it again; open pages reconnect and reload, as after Vite's own re-bundle. Run any other
 * way (pnpm exec vite, vitest), Vite is left alone.
 */

/** Exit status of a server that stopped to have a new dependency bundled outside it. */
export const EXIT_NEW_DEPENDENCY = 86;
/** Exit status of a server that stopped at startup because Vite would reject the bundle. */
export const EXIT_STALE_BUNDLE = 88;
/** Exit status of a server that stopped instead of restarting in process. */
export const EXIT_RESTART = 87;

interface Hashes {
  lockfileHash: string;
  configHash: string;
}

interface Optimizer {
  metadata: Hashes & { optimized: Record<string, unknown>; chunks: Record<string, unknown>; discovered: Record<string, unknown> };
  registerMissingImport: (id: string, resolved: string) => unknown;
}

export interface GuardOptions {
  enabled: boolean;
  root: string;
  exit?: (code: number) => void;
}

/** Whether the bundle on disk carries the hashes Vite expects, which is Vite's own test of it. */
function bundleFits(cacheDir: string, expected: Hashes): boolean {
  try {
    const found = JSON.parse(readFileSync(path.join(cacheDir, 'deps', '_metadata.json'), 'utf8')) as Partial<Hashes>;
    return found.lockfileHash === expected.lockfileHash && found.configHash === expected.configHash;
  } catch {
    return false; // No bundle, or an unreadable one: Vite would make one too.
  }
}

export function bundleGuard({ enabled, root, exit = (code) => process.exit(code) }: GuardOptions): Plugin {
  return {
    name: 'bundle-guard',
    apply: 'serve',
    configureServer(server) {
      if (!enabled) return;
      const say = (msg: string) => server.config.logger.warn(`\n${msg}\n`);
      // Each `throw` below is reached only when exit returns (tests): going on would bundle.
      server.restart = async () => {
        say('restart: stopping so pnpm dev starts the server again around an up-to-date bundle');
        exit(EXIT_RESTART);
        throw new Error('the dev server is stopping instead of restarting in process');
      };
      const optimizer = server.environments.client.depsOptimizer as Optimizer | undefined;
      if (!optimizer) return;
      if (!bundleFits(server.config.cacheDir, optimizer.metadata)) {
        say('the dependency bundle does not fit what is installed: stopping so pnpm dev makes it again outside the server');
        exit(EXIT_STALE_BUNDLE);
        throw new Error('the dev server is stopping instead of bundling at startup');
      }
      const register = optimizer.registerMissingImport.bind(optimizer);
      optimizer.registerMissingImport = (id, resolved) => {
        const { optimized, chunks, discovered } = optimizer.metadata;
        if (id in optimized || id in chunks || id in discovered) return register(id, resolved);
        addExtraDep(root, id);
        say(`new dependency ${id}: stopping so pnpm dev bundles it outside the server`);
        exit(EXIT_NEW_DEPENDENCY);
        throw new Error(`new dependency ${id}: the dev server is stopping to have it bundled`);
      };
    },
  };
}
