// animationSize(): the authored size, and the scale `contain` derives from it
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson, type JsonAsset } from '../../shared/assets.ts';
import { caption, readout, select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const NAMES = ['geometric', 'hamster', 'water-filling', 'morphing-anim'] as const satisfies readonly JsonAsset[];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, width: 520 });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await lottieJson('geometric'), loop: true, autoplay: true }));
  const out = readout(stage);
  const label = caption(stage, '');

  const show = (name: string): void => {
    const { width, height } = dotLottie.animationSize();
    const scale = Math.min(stage.canvas.width / width, stage.canvas.height / height);
    label.textContent = `${name}: ${width} × ${height}`;
    if (out) out.textContent = `animationSize() → { width: ${width}, height: ${height} }   canvas ${stage.canvas.width}×${stage.canvas.height}px   contain scale ${scale.toFixed(3)}`;
  };
  let current: string = NAMES[0];
  dotLottie.addEventListener('load', () => show(current));
  const pick = async (name: string): Promise<void> => {
    current = name;
    dotLottie.load({ data: await lottieJson(name as JsonAsset), loop: true, autoplay: true });
  };
  select(stage, 'animation', NAMES, (n) => void pick(n));

  if (stage.preview) {
    let n = 0;
    stage.repeat(async () => {
      await stage.wait(2200);
      await pick(NAMES[++n % NAMES.length]!);
    }, 0);
  }
  return stage.dispose;
};

export default mount;
