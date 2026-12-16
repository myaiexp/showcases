// Dev server plugin: under pnpm dev, the server exits rather than bundle inside itself
import type { Plugin } from 'vite';
import { addExtraDep } from './extra-deps.ts';

/**
 * Why this exists: Vite bundles every dependency inside the running server in two cases,
 * and for this repo that is about 8 GB, past the dev server's memory cap, with the
 * bundler's memory never handed back:
 *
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
/** Exit status of a server that stopped instead of restarting in process. */
export const EXIT_RESTART = 87;

interface Optimizer {
  metadata: { optimized: Record<string, unknown>; chunks: Record<string, unknown>; discovered: Record<string, unknown> };
  registerMissingImport: (id: string, resolved: string) => unknown;
}

export interface GuardOptions {
  enabled: boolean;
  root: string;
  exit?: (code: number) => void;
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
