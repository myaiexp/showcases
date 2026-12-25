// Points the dotLottie players at the bundled WASM, never the CDN
import { DotLottie, DotLottieWorker } from '@lottiefiles/dotlottie-web';
import wasmUrl from '@lottiefiles/dotlottie-web/dotlottie-player.wasm?url';

// The player downloads its renderer from jsDelivr (then unpkg) unless told otherwise, and once
// setWasmUrl() is called the CDN fallback is off, so a broken path surfaces as `loadError`.
// DotLottieWorker resolves a relative URL against the page and broadcasts it to running workers.
DotLottie.setWasmUrl(new URL(wasmUrl, document.baseURI).href);
DotLottieWorker.setWasmUrl(new URL(wasmUrl, document.baseURI).href);

// Starts compiling the CPU renderer's WASM, which every DotLottie on the page shares, before the first
// player asks for it. The promise isn't kept: the library logs a failed load and forgets it, so the
// next player loads again.
DotLottie.preload().catch(() => undefined);
