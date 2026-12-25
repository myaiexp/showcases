// Bundled fonts for text examples, loaded once without a CDN
import { CAVEAT, type Face, INTER, KALAM, loadFaces, LORA } from '@/assets/fonts.ts';

/** Family names text examples may use in `fontFamily`. All load from files in the bundle. */
export const FONTS = {
  Inter: [INTER],
  Lora: [LORA.regular, LORA.bold, LORA.italic],
  Kalam: [KALAM.regular, KALAM.bold],
  Caveat: [CAVEAT.regular, CAVEAT.bold],
} satisfies Record<string, Face[]>;

export type FontName = keyof typeof FONTS;

/**
 * Adds every bundled face to document.fonts and resolves once all have loaded. Fabric measures
 * text when it is created and caches glyph widths per family, so await this before creating text
 * in a bundled font (or call `cache.clearFontCache(family)` and `initDimensions()` afterwards).
 */
export const loadFonts = (): Promise<void> => loadFaces(FONTS);
