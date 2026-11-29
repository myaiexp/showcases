// Position rule on the dot (keyframes or a fixed point) and Vector rule on the star's scale
import { DotLottie, type Theme } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, checkbox, codeBlock, slider } from '../../shared/controls.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400, width: 400, hint: 'Without a theme the dot sweeps left to right on its own keyframes (slot `dotPos`).' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: slotsLab({ spin: false }), autoplay: true, loop: true }));
  const label = caption(stage, 'no theme');
  const code = codeBlock(stage, '');

  const state = { x: 200, y: 330, scale: 100, fixed: false };
  const apply = (): void => {
    const theme: Theme = { rules: [{ id: 'size', type: 'Vector', value: [state.scale, state.scale] }] };
    // Position with a value pins the dot; with keyframes the dot travels between two points.
    theme.rules.push(
      state.fixed
        ? { id: 'dotPos', type: 'Position', value: [state.x, state.y] }
        : { id: 'dotPos', type: 'Position', keyframes: [{ frame: 0, value: [60, state.y] }, { frame: 90, value: [state.x + 140, state.y - 40] }, { frame: 180, value: [60, state.y] }] },
    );
    dotLottie.setThemeData(theme);
    if (code) code.textContent = JSON.stringify(theme, null, 1);
  };
  checkbox(stage, 'fixed point', state.fixed, (v) => { state.fixed = v; apply(); });
  slider(stage, 'x', 0, 400, 1, state.x, (v) => { state.x = v; apply(); });
  slider(stage, 'y', 0, 400, 1, state.y, (v) => { state.y = v; apply(); });
  slider(stage, 'scale %', 20, 200, 1, state.scale, (v) => { state.scale = v; apply(); });

  dotLottie.addEventListener('load', () => {
    apply();
    if (!stage.preview) return;
    let t = 0;
    stage.every(60, () => {
      t += 0.06;
      state.scale = 100 + Math.sin(t) * 45;
      state.y = 330 + Math.sin(t * 0.7) * 40;
      label.textContent = `Vector scale ${state.scale.toFixed(0)}%  Position y ${state.y.toFixed(0)}`;
      apply();
    });
  });
  return stage.dispose;
};

export default mount;
