// setSpeed(): a multiplier on the animation's own frame rate
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const data = await lottieJson('lolo-walk');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const label = caption(stage, 'speed 1');

  const apply = (speed: number): void => {
    dotLottie.setSpeed(speed);
    label.textContent = `setSpeed(${speed}) → speed ${dotLottie.speed}`;
  };
  slider(stage, 'speed', 0.1, 4, 0.1, 1, apply, (v) => `${v.toFixed(1)}×`);

  if (stage.preview) {
    const speeds = [0.25, 1, 2, 4];
    let n = 0;
    stage.repeat(async () => {
      apply(speeds[n++ % speeds.length]!);
      await stage.wait(2200);
    }, 0);
  }
  return stage.dispose;
};

export default mount;
