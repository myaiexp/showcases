// animationId: the same file, three different starting animations
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption } from '../../shared/controls.ts';
import { multiFile } from '../../shared/multi-file.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, canvases: 3, hint: 'One archive, animationId: dragon, snail, hourglass.' });
  const data = await multiFile(['dragon', 'snail', 'hourglass']);
  const ids = ['hourglass', 'dragon', 'snail'];
  const players = stage.canvases.map((canvas, i) =>
    stage.own(new DotLottie({ canvas, data, animationId: ids[i], loop: true, autoplay: true })),
  );
  const label = caption(stage, '');
  players.forEach((p) => p.addEventListener('load', () => {
    label.textContent = players.map((q) => q.activeAnimationId ?? '…').join(' | ');
  }));
  return stage.dispose;
};

export default mount;
