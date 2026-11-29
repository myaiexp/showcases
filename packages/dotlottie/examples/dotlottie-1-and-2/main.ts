// A version "1.0" and a version "2" manifest side by side
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, canvases: 2 });
  const [left, right] = stage.canvases as [HTMLCanvasElement, HTMLCanvasElement];
  const v1 = stage.own(new DotLottie({ canvas: left, data: await dotLottieFile('exploding-pigeon'), loop: true, autoplay: true }));
  const v2 = stage.own(new DotLottie({ canvas: right, data: await dotLottieFile('test'), loop: true, autoplay: true }));
  const label = caption(stage, '1.0 | 2');

  const show = (): void => {
    label.textContent = `manifest ${v1.manifest?.version ?? '…'} | manifest ${v2.manifest?.version ?? '…'}`;
  };
  v1.addEventListener('load', show);
  v2.addEventListener('load', show);
  v2.addEventListener('load', () => {
    codeBlock(stage, `1.0 → ${JSON.stringify(v1.manifest)}\n\n2   → ${JSON.stringify(v2.manifest)}`);
  });
  return stage.dispose;
};

export default mount;
