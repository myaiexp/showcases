// Bundled fonts for text examples, loaded once from the bundle (no CDN)
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import lora400 from '@fontsource/lora/files/lora-latin-400-normal.woff2?url';
import lora700 from '@fontsource/lora/files/lora-latin-700-normal.woff2?url';
import lora400i from '@fontsource/lora/files/lora-latin-400-italic.woff2?url';
import caveat700 from '@fontsource/caveat/files/caveat-latin-700-normal.woff2?url';

interface Face {
  url: string;
  weight: string;
  style?: 'normal' | 'italic';
}

/** Family names text examples may use in `fontFamily`. */
export const FONTS = {
  Inter: [{ url: inter, weight: '100 900' }],
  Lora: [
    { url: lora400, weight: '400' },
    { url: lora700, weight: '700' },
    { url: lora400i, weight: '400', style: 'italic' },
  ],
  Caveat: [{ url: caveat700, weight: '700' }],
} satisfies Record<string, Face[]>;

let loading: Promise<void> | null = null;

/**
 * Adds every bundled face to document.fonts and resolves once all have loaded. Paper measures
 * text with the canvas when it lays it out, so await this before creating text in these families.
 */
export function loadFonts(): Promise<void> {
  loading ??= Promise.all(
    Object.entries(FONTS).flatMap(([family, faces]) =>
      (faces as Face[]).map(async (f) => {
        const face = new FontFace(family, `url(${f.url})`, { weight: f.weight, style: f.style ?? 'normal' });
        document.fonts.add(await face.load());
      }),
    ),
  ).then(() => undefined);
  return loading;
}
