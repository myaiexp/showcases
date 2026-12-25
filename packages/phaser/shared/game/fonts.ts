// Bundled Inter for the showcase games, loaded before a game boots (canvas text never re-renders)
import { INTER, loadFaces } from '@/assets/fonts.ts';

/**
 * Adds Inter (variable, 100–900) to document.fonts once. A Phaser Text rasterises whatever face
 * is ready when it is made and never redraws when another arrives, so main.ts awaits this before
 * creating the game. Never rejects: if the face fails, text uses the system face, and the next
 * game tries again.
 */
export const loadFonts = (): Promise<void> =>
  loadFaces({ Inter: [INTER] }).catch((err: unknown) => console.warn('phaser: Inter failed to load, using the system face', err));
