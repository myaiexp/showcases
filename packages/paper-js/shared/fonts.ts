// Bundled fonts for text examples, loaded once from the bundle (no CDN)
import { CAVEAT, type Face, INTER, loadFaces, LORA } from '@/assets/fonts.ts';

/** Family names text examples may use in `fontFamily`. */
export const FONTS = {
  Inter: [INTER],
  Lora: [LORA.regular, LORA.bold, LORA.italic],
  Caveat: [CAVEAT.bold],
} satisfies Record<string, Face[]>;

/**
 * Adds every bundled face to document.fonts and resolves once all have loaded. Paper measures
 * text with the canvas when it lays it out, so await this before creating text in these families.
 */
export const loadFonts = (): Promise<void> => loadFaces(FONTS);
