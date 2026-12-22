// Base64 and data: URL encoding
import { expect, it } from 'vitest';
import { dataUrl, toBase64 } from './data-url.ts';

it('encodes a buffer or a view of part of one', () => {
  const bytes = new Uint8Array([9, 0, 127, 128, 255, 9]);
  expect(toBase64(bytes.subarray(1, 5))).toBe('AH+A/w==');
  expect(toBase64(bytes.slice(1, 5).buffer)).toBe('AH+A/w==');
  expect(toBase64(new Uint8Array(0))).toBe('');
});

it('encodes more bytes than one String.fromCharCode call can take', () => {
  const big = Uint8Array.from({ length: 300_001 }, (_, i) => (i * 7) % 256);
  expect(toBase64(big)).toBe(Buffer.from(big).toString('base64'));
});

it('puts the type in front', () => {
  expect(dataUrl(new Uint8Array([1]), 'audio/wav')).toBe('data:audio/wav;base64,AQ==');
});
