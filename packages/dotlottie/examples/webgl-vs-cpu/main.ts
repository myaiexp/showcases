// Two renderers, one animation, draws per second
import { DotLottie } from '@lottiefiles/dotlottie-web';
import { DotLottie as DotLottieWebGL } from '@lottiefiles/dotlottie-web/webgl';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import '../../shared/webgl.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, canvases: 2, hint: 'Left: CPU (WASM rasteriser). Right: WebGL2.' });
  const data = await lottieJson('hamster');
  const [cpuCanvas, glCanvas] = stage.canvases as [HTMLCanvasElement, HTMLCanvasElement];
  const cpu = stage.own(new DotLottie({ canvas: cpuCanvas, data, loop: true, autoplay: true }));
  const gl = stage.own(new DotLottieWebGL({ canvas: glCanvas, data, loop: true, autoplay: true }));
  const label = caption(stage, 'CPU | WebGL');
  const draws = { cpu: 0, gl: 0 };
  cpu.addEventListener('render', () => draws.cpu++);
  gl.addEventListener('render', () => draws.gl++);
  gl.addEventListener('loadError', ({ error }) => (label.textContent = `WebGL: ${error.message}`));
  stage.every(1000, () => {
    label.textContent = `CPU ${draws.cpu}/s | WebGL ${draws.gl}/s`;
    draws.cpu = draws.gl = 0;
  });
  return stage.dispose;
};

export default mount;
