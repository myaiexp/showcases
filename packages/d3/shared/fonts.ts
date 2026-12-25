// Bundled fonts for the D3 showcases (Inter for UI and numbers, Lora for headlines), no CDN
import { INTER, loadFaces, LORA } from '@/assets/fonts.ts';

/** CSS font stacks for showcase styles and SVG text. */
export const SANS = "Inter, system-ui, sans-serif";
export const SERIF = "Lora, Georgia, serif";

/**
 * Adds the faces to document.fonts once and resolves when they have loaded. CSS and SVG text
 * reflow on their own when a face arrives; await this only before measuring text.
 */
export const loadFonts = (): Promise<void> =>
  loadFaces({ Inter: [INTER], Lora: [LORA.regular, LORA.bold, LORA.italic] });
