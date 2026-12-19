// Bundled fonts for the D3 showcases (Inter for UI and numbers, Lora for headlines), no CDN
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import lora400 from '@fontsource/lora/files/lora-latin-400-normal.woff2?url';
import lora700 from '@fontsource/lora/files/lora-latin-700-normal.woff2?url';
import lora400i from '@fontsource/lora/files/lora-latin-400-italic.woff2?url';

interface Face {
  family: 'Inter' | 'Lora';
  url: string;
  weight: string;
  style?: 'normal' | 'italic';
}

const FACES: Face[] = [
  { family: 'Inter', url: inter, weight: '100 900' },
  { family: 'Lora', url: lora400, weight: '400' },
  { family: 'Lora', url: lora700, weight: '700' },
  { family: 'Lora', url: lora400i, weight: '400', style: 'italic' },
];

/** CSS font stacks for showcase styles and SVG text. */
export const SANS = "Inter, system-ui, sans-serif";
export const SERIF = "Lora, Georgia, serif";

let loading: Promise<void> | null = null;

/**
 * Adds the faces to document.fonts once and resolves when they have loaded. CSS and SVG text
 * reflow on their own when a face arrives; await this only before measuring text.
 */
export function loadFonts(): Promise<void> {
  loading ??= Promise.all(
    FACES.map(async (f) => {
      const face = new FontFace(f.family, `url(${f.url})`, { weight: f.weight, style: f.style ?? 'normal' });
      document.fonts.add(await face.load());
    }),
  ).then(() => undefined);
  return loading;
}
