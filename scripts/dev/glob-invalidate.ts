// Dev server plugin: a file added or removed under a glob drops its stale transforms
import type { Plugin } from 'vite';

/**
 * Why this exists: when a file is created or deleted, Vite's import-glob plugin hands the
 * modules whose globs match it to the HMR pass, which invalidates them with isHmr = true.
 * That sets lastHMRTimestamp only. The guards that keep a stale transform out of the cache
 * compare against lastInvalidationTimestamp: a request already in flight (its glob expanded
 * before the new file existed) is still cached when it finishes, and new requests are handed
 * that same in-flight result. The package's modules then list the old examples until one is edited.
 * Seen with several example folders created at once while a page reloaded (Vite 8.3).
 *
 * An edited file never hits this: Vite's moduleGraph.onFileChange invalidates non-HMR
 * first. So for creates and deletes only, this does the same for the glob's modules.
 * order: 'post' runs it after vite:import-glob has added them to `modules`.
 */
export const globInvalidate: Plugin = {
  name: 'glob-invalidate',
  apply: 'serve',
  hotUpdate: {
    order: 'post',
    handler({ type, modules }) {
      if (type === 'update') return;
      const seen = new Set<(typeof modules)[number]>();
      for (const mod of modules) this.environment.moduleGraph.invalidateModule(mod, seen);
    },
  },
};
