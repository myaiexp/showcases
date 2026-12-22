// Loads Vizzu's WebAssembly module once per page, from the copy Vite bundles
import { once } from '@/once.ts';
import Vizzu from 'vizzu';
import wasmUrl from 'vizzu/cvizzu.wasm?url';

/**
 * Vizzu looks for cvizzu.wasm next to vizzu.min.js, which Vite's dependency bundling moves,
 * so the URL is set before the first chart (the Initialization chapter's "Working with
 * bundlers"). The module is shared by every chart on the page. Vizzu keeps a failed
 * initialize() until the page reloads, so the file is downloaded first and handed over as a blob:
 * a failed download never reaches Vizzu, and the next chart tries again.
 */
export const vizzuReady = once(async () => {
  const res = await fetch(wasmUrl);
  if (!res.ok) throw new Error(`vizzu: ${wasmUrl} answered HTTP ${res.status}`);
  const wasm = new Blob([await res.arrayBuffer()], { type: 'application/wasm' });
  const url = URL.createObjectURL(wasm);
  Vizzu.options({ wasmUrl: url });
  await Vizzu.initialize();
  URL.revokeObjectURL(url);
});
