// Bundled Inter for the showcase games, loaded before a game boots (canvas text never re-renders)
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';

let loading: Promise<void> | null = null;

/**
 * Adds Inter (variable, 100–900) to document.fonts once. A Phaser Text rasterises whatever face
 * is ready when it is made and never redraws when another arrives, so main.ts awaits this before
 * creating the game. Never rejects: if the face fails, text uses the system face.
 */
export function loadFonts(): Promise<void> {
  loading ??= (async () => {
    try {
      const face = new FontFace('Inter', `url(${inter})`, { weight: '100 900' });
      document.fonts.add(await face.load());
    } catch (err) {
      console.warn('phaser: Inter failed to load, using the system face', err);
    }
  })();
  return loading;
}
