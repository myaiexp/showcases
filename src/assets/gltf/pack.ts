// The GLB container: a glTF document and its binary buffer as one file

/** Bytes to add to `length` to reach the 4-byte boundary glTF aligns chunks and accessors to. */
export const padding = (length: number): number => (4 - (length % 4)) % 4;

/**
 * Packs a glTF 2.0 document and the buffer its bufferViews index into a GLB file. `bin` may come
 * as chunks, which are laid end to end; align each one to 4 bytes yourself (`padding`), because
 * the bufferViews' offsets depend on it. `buffers` is written here, from the length of `bin`.
 */
export function packGlb(gltf: object, bin: Uint8Array | readonly Uint8Array[]): Uint8Array<ArrayBuffer> {
  const chunks = bin instanceof Uint8Array ? [bin] : bin;
  const byteLength = chunks.reduce((n, c) => n + c.length, 0);
  const json = new TextEncoder().encode(JSON.stringify({ ...gltf, buffers: [{ byteLength }] }));
  const jsonLength = json.length + padding(json.length);
  const binLength = byteLength + padding(byteLength);
  const binAt = 20 + jsonLength;
  const out = new Uint8Array(binAt + 8 + binLength);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); // 'glTF'
  dv.setUint32(4, 2, true);
  dv.setUint32(8, out.length, true);
  dv.setUint32(12, jsonLength, true);
  dv.setUint32(16, 0x4e4f534a, true); // 'JSON'
  out.fill(0x20, 20, binAt); // the JSON chunk is padded with spaces, the BIN chunk with zeros
  out.set(json, 20);
  dv.setUint32(binAt, binLength, true);
  dv.setUint32(binAt + 4, 0x004e4942, true); // 'BIN\0'
  let at = binAt + 8;
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.length;
  }
  return out;
}
