// data as a Lottie JSON string
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const json: string = await lottieJson('open-envelope');

  stage.own(new DotLottie({ canvas: stage.canvas, data: json, autoplay: true, loop: true }));

  caption(stage, `data: string (${(json.length / 1024).toFixed(0)} KB)`);
  const info = readout(stage);
  if (info) info.textContent = `typeof data = ${typeof json}\n${json.slice(0, 110)}…`;
  return stage.dispose;
};

export default mount;
