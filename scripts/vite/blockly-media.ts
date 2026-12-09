// Vite plugin: serves and copies Blockly's media folder (sprites, cursors, icons, sounds)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';
import { staticDir } from './static-dir.ts';

/**
 * Blockly reads its zoom and trashcan sprites, drag cursors, comment and bubble icons and its
 * sounds from the `media` option at run time, `https://static.blockly.com/media/` by default
 * (the docs' "Media folder option"). Vite bundles only what is imported, so the installed
 * `blockly/media` folder is served at `/blockly-media/` and copied to `<outDir>/blockly-media/`.
 * packages/blockly/shared/setup.ts passes that path as `media`.
 */
export const BLOCKLY_MEDIA_URL_DIR = 'blockly-media';

/** The `media` folder of the installed package. */
export function blocklyMediaDir(): string {
  const require = createRequire(import.meta.url);
  // blockly's exports map leaves out package.json; its main entry sits at the package root.
  return join(dirname(require.resolve('blockly')), 'media');
}

export function blocklyMedia(): Plugin {
  return staticDir({ name: 'blockly-media', urlDir: BLOCKLY_MEDIA_URL_DIR, root: blocklyMediaDir });
}
