// Dev server plugin: records this server's URL in the worktree's claim file
import type { AddressInfo } from 'node:net';
import type { Plugin, ViteDevServer } from 'vite';
import { claim, release, self, update, type Proc } from './server-record.ts';

/**
 * Under pnpm dev the launcher has claimed the worktree already (scripts/dev/server-reuse.ts)
 * and passes its pid; this adds the server's pid and URL once it listens, which is what a
 * second pnpm dev hands back. Run as raw Vite (pnpm exec vite), the server claims the
 * worktree itself, and where another holds it, prints that one's URL and exits 1: it did
 * not start what it was asked to.
 * vitest's servers (and any without a watcher or an HTTP server) are left out.
 */

export interface RecordOptions {
  enabled: boolean;
  root: string;
  /** pnpm dev's launcher pid (SHOWCASES_DEV_LAUNCHER_PID), or null for raw Vite. */
  launcherPid: number | null;
  exit?: (code: number) => void;
}

export function serverRecord({ enabled, root, launcherPid, exit = (code) => process.exit(code) }: RecordOptions): Plugin {
  return {
    name: 'server-record',
    apply: 'serve',
    configureServer(server) {
      const http = server.httpServer;
      if (!enabled || !http || server.config.server.watch === null) return;
      const me = self();
      let holder: Proc;
      if (launcherPid !== null) holder = { pid: launcherPid, start: null };
      else {
        const result = claim(root, me);
        if (!result.claimed) {
          const { record } = result;
          const where = record.url ? `at ${record.url}` : '(still starting)';
          server.config.logger.error(
            `\nA dev server already serves this worktree ${where}, pid ${record.holder.pid}. Use it, or stop it before starting another.\n`,
          );
          if (record.url) console.log(record.url);
          exit(1);
          return;
        }
        holder = me;
        const onExit = () => release(root, me);
        process.once('exit', onExit);
        http.once('close', () => {
          // Dropped with the server, so in-process restarts do not pile up exit listeners.
          process.off('exit', onExit);
          release(root, me);
        });
      }
      http.once('listening', () => {
        const url = urlOf(server, http.address());
        if (!url) return;
        // A raw server restarted in process: the old one's close gave the claim up.
        if (launcherPid === null) claim(root, me);
        update(root, holder, (record) => ({ ...record, server: me, url }));
      });
    },
  };
}

function urlOf(server: ViteDevServer, address: string | AddressInfo | null): string | null {
  if (!address || typeof address === 'string') return null;
  const wildcard = ['127.0.0.1', '::1', '::', '0.0.0.0'].includes(address.address);
  const host = wildcard ? 'localhost' : address.family === 'IPv6' ? `[${address.address}]` : address.address;
  const protocol = server.config.server.https ? 'https' : 'http';
  return `${protocol}://${host}:${address.port}${server.config.base.startsWith('/') ? server.config.base : '/'}`;
}
