// canvas: { width, height } and the `buffer` pixels, drawn by hand
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await lottieJson('dancing-star');
  const label = caption(stage, 'RenderSurface');
  const out = readout(stage);
  const size = stage.preview ? 200 : 300;
  const ctx2d = stage.canvas.getContext('2d')!;
  stage.canvas.width = size;
  stage.canvas.height = size;

  // The player never sees the visible canvas: it draws into a plain { width, height } surface.
  const surface = { width: size, height: size };
  const dotLottie = stage.own(new DotLottie({ canvas: surface, data, loop: true, autoplay: true }));

  dotLottie.addEventListener('render', () => {
    const pixels = dotLottie.buffer;
    if (!pixels || pixels.length !== size * size * 4) return;
    ctx2d.putImageData(new ImageData(new Uint8ClampedArray(pixels), size, size), 0, 0);
    const text = `buffer ${pixels.length} bytes (${size}×${size} RGBA)`;
    label.textContent = text;
    if (out) out.textContent = `${text}; first pixel ${Array.from(pixels.subarray(0, 4)).join(', ')}`;
  });
  return stage.dispose;
};

export default mount;
