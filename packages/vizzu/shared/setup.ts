// Loads Vizzu's WebAssembly module once per page, from the copy Vite bundles
import { withLocalCopy } from '@/assets/download.ts';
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
export const vizzuReady = once(() =>
  withLocalCopy(wasmUrl, 'application/wasm', (localWasm) => {
    Vizzu.options({ wasmUrl: localWasm });
    return Vizzu.initialize();
  }),
);
