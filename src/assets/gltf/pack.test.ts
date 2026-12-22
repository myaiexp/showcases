// The GLB container: chunk lengths, padding and the buffer length it writes
import { describe, expect, it } from 'vitest';
import { packGlb, padding } from './pack.ts';

/** The JSON text and BIN bytes of a GLB, padding included. */
function split(glb: Uint8Array<ArrayBuffer>): { text: string; bin: Uint8Array; total: number } {
  const dv = new DataView(glb.buffer);
  const jsonLength = dv.getUint32(12, true);
  expect(jsonLength % 4).toBe(0);
  expect(dv.getUint32(20 + jsonLength, true) % 4).toBe(0);
  expect(28 + jsonLength + dv.getUint32(20 + jsonLength, true)).toBe(glb.length);
  return { text: new TextDecoder().decode(glb.subarray(20, 20 + jsonLength)), bin: glb.subarray(28 + jsonLength), total: dv.getUint32(8, true) };
}

it('gives the padding to the next multiple of four', () => {
  expect([0, 1, 2, 3, 4].map(padding)).toEqual([0, 3, 2, 1, 0]);
});

describe('packGlb', () => {
  // Names of 0 to 3 letters put the JSON at every remainder; é and 日 take 2 and 3 bytes each.
  it.each(['', 'a', 'ab', 'abc', 'é', '日本'])('pads the JSON chunk with spaces, by bytes: %j', (name) => {
    const glb = packGlb({ asset: { version: '2.0' }, name }, new Uint8Array(4));
    const { text, total } = split(glb);
    expect(total).toBe(glb.length);
    expect(JSON.parse(text)).toEqual({ asset: { version: '2.0' }, name, buffers: [{ byteLength: 4 }] });
    expect(text).toMatch(/\} {0,3}$/);
  });

  it('lays chunks end to end, zero-pads the BIN chunk and states the unpadded length', () => {
    const { text, bin } = split(packGlb({}, [new Uint8Array([1, 2, 3, 4]), new Uint8Array([5])]));
    expect([...bin]).toEqual([1, 2, 3, 4, 5, 0, 0, 0]);
    expect(JSON.parse(text).buffers).toEqual([{ byteLength: 5 }]);
  });

  it('replaces a stale buffers entry', () => {
    const { text } = split(packGlb({ buffers: [{ byteLength: 99, uri: 'x' }] }, new Uint8Array(8)));
    expect(JSON.parse(text).buffers).toEqual([{ byteLength: 8 }]);
  });
});
