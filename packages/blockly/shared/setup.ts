// Blockly page setup: the local media folder and the default dark theme
import DarkTheme from '@blockly/theme-dark';
import type * as Blockly from 'blockly';

/**
 * Blockly loads its zoom and trashcan sprites, drag cursors, comment icons and sounds from the
 * `media` option, static.blockly.com by default. scripts/vite/blockly-media.ts serves the
 * installed `blockly/media` folder at `<base>/blockly-media/`. The CSS that points at the
 * sprites and cursors is injected once per page by the first `inject`, so every workspace
 * passes the same path (`stage.options`).
 */
export const MEDIA = new URL(`${import.meta.env.BASE_URL}blockly-media/`, document.baseURI).href;

/** The gallery is dark, so stages start on @blockly/theme-dark; theme examples pass their own. */
export const THEME: Blockly.Theme = DarkTheme;
