// Registers the gallery's open fonts with DotLottie.registerFont, once
//
// registerFont() takes TrueType/OpenType bytes and refuses WOFF and WOFF2 ("Font data may be
// invalid"). The repo's fontsource packages ship WOFF, so this unwraps WOFF 1.0 into a plain
// sfnt: copy each table out of the WOFF directory, inflating the ones that are zlib-compressed.
import { onceByKey } from '@/once.ts';
import { DotLottie } from '@lottiefiles/dotlottie-web';
import caveat from '@fontsource/caveat/files/caveat-latin-700-normal.woff?inline';
import kalam from '@fontsource/kalam/files/kalam-latin-700-normal.woff?inline';
import lora from '@fontsource/lora/files/lora-latin-700-normal.woff?inline';
import loraItalic from '@fontsource/lora/files/lora-latin-400-italic.woff?inline';

/** Family names text examples may put in a Lottie `fonts.list[].fName` and a text document's `f`. */
export const FONTS = { Caveat: caveat, Kalam: kalam, Lora: lora, 'Lora Italic': loraItalic } as const;
export type FontName = keyof typeof FONTS;

const register = onceByKey<string>();

/**
 * Resolves when every FONTS family is registered with the player. Never rejects: a family that
 * failed (registerFont() answers false when the player's wasm did not load) is tried again by the next call.
 */
export async function registerFonts(): Promise<void> {
  const one = async (name: string, url: string): Promise<void> => {
    const ok = await DotLottie.registerFont(name, await woffToSfnt(fromDataUrl(url)));
    if (!ok) throw new Error(`registerFont(${name}) failed`);
  };
  await Promise.all(
    Object.entries(FONTS).map(([name, url]) =>
      register(name, () => one(name, url)).catch((err: unknown) => console.error('dotlottie:', err)),
    ),
  );
}

/** Vite's `?inline` gives a base64 data: URL; decode it without fetching. */
function fromDataUrl(url: string): Uint8Array {
  const bytes = atob(url.slice(url.indexOf(',') + 1));
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) out[i] = bytes.charCodeAt(i);
  return out;
}

async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** WOFF 1.0 → TrueType/OpenType: 44-byte header, 20-byte table entries, zlib tables. */
export async function woffToSfnt(woff: Uint8Array): Promise<Uint8Array> {
  const view = new DataView(woff.buffer, woff.byteOffset, woff.byteLength);
  if (view.getUint32(0) !== 0x774f4646) throw new Error('not a WOFF 1.0 file');
  const flavor = view.getUint32(4);
  const count = view.getUint16(12);
  const tables = Array.from({ length: count }, (_, i) => {
    const at = 44 + i * 20;
    return { tag: view.getUint32(at), offset: view.getUint32(at + 4), compLength: view.getUint32(at + 8), origLength: view.getUint32(at + 12), checksum: view.getUint32(at + 16) };
  });
  const pad = (n: number): number => (n + 3) & ~3;
  const size = 12 + count * 16 + tables.reduce((n, t) => n + pad(t.origLength), 0);
  const out = new Uint8Array(size);
  const w = new DataView(out.buffer);
  let selector = 0;
  while (1 << (selector + 1) <= count) selector++;
  const range = (1 << selector) * 16;
  w.setUint32(0, flavor);
  w.setUint16(4, count);
  w.setUint16(6, range);
  w.setUint16(8, selector);
  w.setUint16(10, count * 16 - range);
  let offset = 12 + count * 16;
  for (const [i, t] of tables.entries()) {
    const raw = woff.subarray(t.offset, t.offset + t.compLength);
    const data = t.compLength < t.origLength ? await inflate(raw) : raw;
    const dir = 12 + i * 16;
    w.setUint32(dir, t.tag);
    w.setUint32(dir + 4, t.checksum);
    w.setUint32(dir + 8, offset);
    w.setUint32(dir + 12, t.origLength);
    out.set(data, offset);
    offset += pad(t.origLength);
  }
  return out;
}
