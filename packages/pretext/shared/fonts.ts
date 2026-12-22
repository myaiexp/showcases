// Bundled webfonts for the Pretext showcases, loaded before any text is prepared
import { once } from '@/once.ts';
import { clearCache } from '@chenglou/pretext';
import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import interLatinExt from '@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2?url';
import interGreek from '@fontsource-variable/inter/files/inter-greek-wght-normal.woff2?url';
import lora400 from '@fontsource/lora/files/lora-latin-400-normal.woff2?url';
import lora400Ext from '@fontsource/lora/files/lora-latin-ext-400-normal.woff2?url';
import lora400i from '@fontsource/lora/files/lora-latin-400-italic.woff2?url';
import lora400iExt from '@fontsource/lora/files/lora-latin-ext-400-italic.woff2?url';
import lora700 from '@fontsource/lora/files/lora-latin-700-normal.woff2?url';
import lora700Ext from '@fontsource/lora/files/lora-latin-ext-700-normal.woff2?url';

/**
 * Own family names: paper-js registers `Inter` with the latin file and no unicode-range, and two
 * same-named face sets in one visit would let face order decide which file a letter comes from.
 */
export const SANS = 'PxInter';
export const SERIF = 'PxLora';

// unicode-range values from the fontsource packages' index.css.
const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const GREEK = 'U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF';

interface Face {
  family: string;
  url: string;
  weight: string;
  range: string;
  style?: 'normal' | 'italic';
}

const FACES: Face[] = [
  { family: SANS, url: interLatin, weight: '100 900', range: LATIN },
  { family: SANS, url: interLatinExt, weight: '100 900', range: LATIN_EXT },
  { family: SANS, url: interGreek, weight: '100 900', range: GREEK },
  { family: SERIF, url: lora400, weight: '400', range: LATIN },
  { family: SERIF, url: lora400Ext, weight: '400', range: LATIN_EXT },
  { family: SERIF, url: lora400i, weight: '400', range: LATIN, style: 'italic' },
  { family: SERIF, url: lora400iExt, weight: '400', range: LATIN_EXT, style: 'italic' },
  { family: SERIF, url: lora700, weight: '700', range: LATIN },
  { family: SERIF, url: lora700Ext, weight: '700', range: LATIN_EXT },
];

const load = once(async () => {
  const failed: string[] = [];
  await Promise.all(
    FACES.map(async (f) => {
      const face = new FontFace(f.family, `url(${f.url})`, {
        weight: f.weight,
        style: f.style ?? 'normal',
        unicodeRange: f.range,
      });
      document.fonts.add(face);
      // A face that fails to load leaves the CSS fallback in its place; the others still count.
      await face.load().catch((err: unknown) => failed.push(`${f.family} ${f.weight}: ${String(err)}`));
    }),
  );
  clearCache();
  if (failed.length) throw new Error(failed.join('; '));
});

/**
 * Adds every face to document.fonts before loading it (Safari keeps fallback widths otherwise),
 * waits for all of them, then clears Pretext's caches once: an earlier example may have prepared
 * text in these families while they were still the fallback font. Never rejects: text uses the
 * fallback for a face that failed, and the next mount tries again.
 */
export const loadFonts = (): Promise<void> => load().catch((err: unknown) => console.warn('pretext fonts failed to load', err));
