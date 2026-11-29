// useFrameInterpolation across many players: total draws per second
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson, type JsonAsset } from '../../shared/assets.ts';
import { caption, checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const NAMES: JsonAsset[] = ['lolo-walk', 'walker', 'snail', 'a-mountain'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: ctx.preview ? 200 : 360, hint: '12 players at 24 to 30 frames per second authored.' });
  const label = caption(stage, '');
  const grid = document.createElement('div');
  grid.style.cssText = 'position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);gap:2px';
  stage.frame.append(grid);
  const canvases = [stage.canvas];
  for (let i = 1; i < 12; i++) canvases.push(document.createElement('canvas'));
  for (const c of canvases) {
    c.style.cssText = 'display:block;width:100%;height:100%;min-height:0';
    grid.append(c);
  }
  const datas = await Promise.all(NAMES.map((n) => lottieJson(n)));
  let interpolate = false;
  let draws = 0;
  const players = canvases.map((canvas, i) => {
    const p = stage.own(new DotLottie({ canvas, data: datas[i % 4]!, loop: true, autoplay: true, useFrameInterpolation: interpolate }));
    p.addEventListener('render', () => draws++);
    return p;
  });
  const set = (on: boolean): void => {
    interpolate = on;
    for (const p of players) p.setUseFrameInterpolation(on);
  };
  stage.every(1000, () => {
    label.textContent = `interpolation ${interpolate ? 'on' : 'off'} · ${draws} draws/s total`;
    draws = 0;
  });
  checkbox(stage, 'useFrameInterpolation', false, set);

  if (stage.preview) {
    stage.repeat(async () => {
      await stage.wait(3500);
      set(!interpolate);
    }, 0);
  }
  return stage.dispose;
};


export default mount;
