// Vite plugin: package.ts?metas and ?showcases are one module holding all of a package's metadata
import type { Plugin } from 'vite';

/**
 * Why this exists (idea #8928): src/registry.ts used to glob every meta.ts lazily, and
 * codeSplitting groups put a package's metas in one chunk. That holds only while no module in
 * the whole build has a top-level await. harfbuzzjs (tegaki) and @rose-lang/wasm (penrose) have
 * one, and Rolldown then gives every lazily imported module a chunk of its own that re-exports
 * from the group: opening a package fetched one file per example. With one lazy import per
 * package there is nothing to re-export, and the app entry no longer lists every meta.
 */
const FILES: Record<string, string> = { metas: 'meta.ts', showcases: 'showcase.ts' };
const ID = /\/package\.ts\?(metas|showcases)$/;

export const packageMetadata: Plugin = {
  name: 'package-metadata',
  load(id) {
    const file = FILES[ID.exec(id)?.[1] ?? ''];
    // Vite's own glob, so an example added or removed in pnpm dev reaches this module.
    return file ? `export default import.meta.glob('./examples/*/${file}', { eager: true, import: 'default' });` : null;
  },
};
