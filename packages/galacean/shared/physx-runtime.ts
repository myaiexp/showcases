// Points PhysX's runtime script at the bundled wasm instead of the CDN URL written into it

const CDN_WASM = /(["'])https?:\/\/[^"']+\/physx\.release\.wasm\1/g;
const REMOTE_WASM = /https?:\/\/[^\s"'`]+\.wasm\b/;

/**
 * `source` (libs/physx.release.js) with every CDN URL of its wasm replaced by `wasmUrl`. Throws
 * when there is none, or when another remote wasm would be left: the page must not load from a CDN.
 */
export function withLocalWasm(source: string, wasmUrl: string): string {
  const without = source.replace(CDN_WASM, '');
  if (without === source || REMOTE_WASM.test(without)) {
    throw new Error('physx.release.js names its wasm URL differently; update shared/physx-runtime.ts');
  }
  // A function, because `$` has a meaning in a replacement string.
  return source.replace(CDN_WASM, () => JSON.stringify(wasmUrl));
}
