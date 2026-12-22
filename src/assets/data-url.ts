// Bytes as base64 text and data: URLs

/** `bytes` as base64. */
export function toBase64(bytes: Uint8Array | ArrayBuffer): string {
  const all = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  // In slices: String.fromCharCode takes each byte as an argument, and engines cap how many.
  let binary = '';
  for (let i = 0; i < all.length; i += 0x8000) binary += String.fromCharCode(...all.subarray(i, i + 0x8000));
  return btoa(binary);
}

/** `bytes` as a base64 data: URL of MIME type `type`. */
export function dataUrl(bytes: Uint8Array | ArrayBuffer, type: string): string {
  return `data:${type};base64,${toBase64(bytes)}`;
}
