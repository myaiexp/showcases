// Reading the player before and after `load`
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { caption, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 330 });
  const data = await dotLottieFile('exploding-pigeon');
  const out = readout(stage);
  const label = caption(stage, 'constructed');
  const rows: string[] = [];

  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, autoplay: true, loop: true }));
  const snap = (when: string): void => {
    const p = dotLottie;
    rows.push(`${when.padEnd(12)} isReady ${String(p.isReady).padEnd(5)} isLoaded ${String(p.isLoaded).padEnd(5)} totalFrames ${String(p.totalFrames).padEnd(4)} duration ${p.duration.toFixed(2)}s  manifest ${p.manifest ? 'yes' : 'null'}  markers ${p.markers().length}`);
    if (out) out.textContent = rows.join('\n');
    label.textContent = when;
  };
  snap('constructed');
  dotLottie.addEventListener('ready', () => snap('ready'));
  dotLottie.addEventListener('load', () => snap('load'));
  if (out) out.style.textAlign = 'left';
  return stage.dispose;
};

export default mount;
