// The same API from '@lottiefiles/dotlottie-web/webgl'
import { DotLottie as DotLottieWebGL } from '@lottiefiles/dotlottie-web/webgl';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import '../../shared/webgl.ts'; // its own WASM URL

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Rasterised on the GPU; the WebGL2 context lives on the canvas.' });
  const data = await lottieJson('dragon');
  const label = caption(stage, 'WebGL renderer');

  const dotLottie = stage.own(new DotLottieWebGL({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  dotLottie.addEventListener('load', () => (label.textContent = `WebGL · ${dotLottie.totalFrames} frames`));
  dotLottie.addEventListener('loadError', ({ error }) => (label.textContent = `loadError: ${error.message}`));
  return stage.dispose;
};

export default mount;
