// complete → loadAnimation(random other id), with a history strip
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption } from '../../shared/controls.ts';
import { multiFile } from '../../shared/multi-file.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await multiFile(['dragon', 'hourglass', 'celebrate', 'snail', 'waves']);
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: false, autoplay: true, speed: 2 }));
  const label = caption(stage, '');
  const history: string[] = [];

  dotLottie.addEventListener('load', () => {
    history.push(dotLottie.activeAnimationId ?? '?');
    label.textContent = history.slice(-4).join(' → ');
  });
  dotLottie.addEventListener('complete', () => {
    const others = (dotLottie.manifest?.animations ?? []).filter((a) => a.id !== dotLottie.activeAnimationId);
    dotLottie.loadAnimation(others[Math.floor(Math.random() * others.length)]!.id);
    dotLottie.play();
  });
  return stage.dispose;
};

export default mount;
