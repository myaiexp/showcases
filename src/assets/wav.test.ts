// The WAV header fields and sample encoding
import { expect, it } from 'vitest';
import { wavBlob, wavBytes } from './wav.ts';

const text = (b: Uint8Array, at: number, n: number): string => new TextDecoder().decode(b.subarray(at, at + n));

it('writes the header of a stereo 16-bit PCM file', () => {
  const b = wavBytes([new Float32Array(10), new Float32Array(10)], 22050);
  const dv = new DataView(b.buffer);
  expect(b.length).toBe(44 + 40);
  expect([text(b, 0, 4), text(b, 8, 8), text(b, 36, 4)]).toEqual(['RIFF', 'WAVEfmt ', 'data']);
  expect(dv.getUint32(4, true)).toBe(b.length - 8);
  expect(dv.getUint32(16, true)).toBe(16);
  expect([20, 22, 32, 34].map((at) => dv.getUint16(at, true))).toEqual([1, 2, 4, 16]);
  expect([24, 28, 40].map((at) => dv.getUint32(at, true))).toEqual([22050, 88200, 40]);
});

it('interleaves channels, rounds, and clamps what is out of range', () => {
  const b = wavBytes([[0, 1, 2, 0.5], [-1, -3, 0.25, 0]], 8000);
  const samples = [...new Int16Array(b.buffer, 44)];
  expect(samples).toEqual([0, -32767, 32767, -32767, 32767, 8192, 16384, 0]);
});

it('refuses channels of different lengths', () => {
  expect(() => wavBytes([[0, 0], [0]], 8000)).toThrow('differ in length');
});

it('makes an empty file from no samples', () => {
  expect(wavBytes([[]], 8000)).toHaveLength(44);
});

it('wraps the same bytes in an audio/wav Blob', async () => {
  const blob = wavBlob([[0, 0.5]], 8000);
  expect(blob.type).toBe('audio/wav');
  expect(new Uint8Array(await blob.arrayBuffer())).toEqual(wavBytes([[0, 0.5]], 8000));
});
