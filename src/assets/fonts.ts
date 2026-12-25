// Bundled font faces and one loader that adds them to the page
import { onceByKey } from '@/once.ts';
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import lora400 from '@fontsource/lora/files/lora-latin-400-normal.woff2?url';
import lora700 from '@fontsource/lora/files/lora-latin-700-normal.woff2?url';
import lora400i from '@fontsource/lora/files/lora-latin-400-italic.woff2?url';
import kalam400 from '@fontsource/kalam/files/kalam-latin-400-normal.woff2?url';
import kalam700 from '@fontsource/kalam/files/kalam-latin-700-normal.woff2?url';
import caveat400 from '@fontsource/caveat/files/caveat-latin-400-normal.woff2?url';
import caveat700 from '@fontsource/caveat/files/caveat-latin-700-normal.woff2?url';

export interface Face {
  url: string;
  /** CSS font-weight descriptor: '400', '700' or a range for a variable font. */
  weight: string;
  style?: 'normal' | 'italic';
  /** CSS unicode-range, for a family split over several files. */
  unicodeRange?: string;
}

// Latin files only. Name the faces a gallery uses: each one listed is a download.
export const INTER = { url: inter, weight: '100 900' } satisfies Face;
export const LORA = {
  regular: { url: lora400, weight: '400' },
  bold: { url: lora700, weight: '700' },
  italic: { url: lora400i, weight: '400', style: 'italic' },
} satisfies Record<string, Face>;
export const KALAM = {
  regular: { url: kalam400, weight: '400' },
  bold: { url: kalam700, weight: '700' },
} satisfies Record<string, Face>;
export const CAVEAT = {
  regular: { url: caveat400, weight: '400' },
  bold: { url: caveat700, weight: '700' },
} satisfies Record<string, Face>;

const loaded = onceByKey<string>();

async function loadFace(family: string, { url, ...descriptors }: Face): Promise<void> {
  const face = new FontFace(family, `url("${url}")`, descriptors);
  // Added before it loads: Safari keeps the fallback font's widths otherwise.
  document.fonts.add(face);
  try {
    await face.load();
  } catch (err) {
    document.fonts.delete(face);
    throw new Error(`${family} ${descriptors.weight}: ${String(err)}`, { cause: err });
  }
}

/**
 * Adds faces to document.fonts by family name and resolves when every one can be measured. A face
 * is loaded once per page, whichever galleries ask for it. When some fail the others still load;
 * then it rejects, naming them, and the next call tries only those again.
 */
export async function loadFaces(families: Readonly<Record<string, readonly Face[]>>): Promise<void> {
  const results = await Promise.allSettled(
    Object.entries(families).flatMap(([family, faces]) =>
      faces.map((face) => loaded(`${family} ${face.url}`, () => loadFace(family, face))),
    ),
  );
  const failed = results.flatMap((r) => (r.status === 'rejected' ? [(r.reason as Error).message] : []));
  if (failed.length > 0) throw new Error(failed.join('; '));
}
