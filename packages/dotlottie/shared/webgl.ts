// Points the WebGL renderer at its own bundled WASM (import it for the side effect)
import { DotLottie as DotLottieWebGL } from '@lottiefiles/dotlottie-web/webgl';
import wasmUrl from '@lottiefiles/dotlottie-web/webgl/dotlottie-player.wasm?url';

// The WebGL build ships its own WASM under dist/webgl/ and has its own static setWasmUrl(); the
// default player's setting does not reach it, and without one it would fetch from a CDN.
DotLottieWebGL.setWasmUrl(new URL(wasmUrl, document.baseURI).href);
