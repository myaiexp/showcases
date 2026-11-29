// A theme object built in code: Color rules for two fills, Scalar rules for width, opacity and angle
import { DotLottie, type Theme } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock, color, slider } from '../../shared/controls.ts';
import { rgb } from '../../shared/lottie.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400, width: 400, hint: 'The scene slots `accent`, `ring` (colours) and `ringWidth`, `opacity`, `spin` (scalars). Every input rebuilds the theme and sends it again.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: slotsLab({ spin: false }), autoplay: true, loop: true }));
  const label = caption(stage, 'no theme');
  const code = codeBlock(stage, '');

  const theme: Theme = { rules: [] };
  const apply = (rules: Theme['rules']): void => {
    theme.rules = rules;
    dotLottie.setThemeData(theme); // an object works; so does JSON.stringify(theme)
    if (code) code.textContent = JSON.stringify(theme, null, 1);
  };
  const state = { accent: '#06d6a0', ring: '#ffd166', ringWidth: 8, opacity: 100, spin: 0 };
  const rebuild = (): void =>
    apply([
      { id: 'accent', type: 'Color', value: rgb(state.accent) },
      { id: 'ring', type: 'Color', value: rgb(state.ring) },
      { id: 'ringWidth', type: 'Scalar', value: state.ringWidth },
      { id: 'opacity', type: 'Scalar', value: state.opacity },
      { id: 'spin', type: 'Scalar', value: state.spin },
    ]);
  color(stage, 'accent', state.accent, (v) => { state.accent = v; rebuild(); });
  color(stage, 'ring', state.ring, (v) => { state.ring = v; rebuild(); });
  slider(stage, 'ringWidth', 1, 40, 1, state.ringWidth, (v) => { state.ringWidth = v; rebuild(); });
  slider(stage, 'opacity', 0, 100, 1, state.opacity, (v) => { state.opacity = v; rebuild(); });
  slider(stage, 'spin', 0, 360, 1, state.spin, (v) => { state.spin = v; rebuild(); });

  dotLottie.addEventListener('load', () => {
    rebuild();
    if (!stage.preview) return;
    // Card: sweep the numbers and swap the colours.
    const palette = ['#06d6a0', '#ffd166', '#118ab2', '#ef476f'];
    let n = 0;
    stage.repeat(async () => {
      for (let i = 0; i <= 20 && !stage.disposed; i++) {
        state.ringWidth = 4 + i * 1.5;
        state.spin = i * 18;
        state.opacity = 100 - Math.abs(i - 10) * 5;
        rebuild();
        label.textContent = `Scalar ringWidth ${state.ringWidth.toFixed(0)} spin ${state.spin}`;
        await stage.wait(70);
      }
      state.accent = palette[++n % 4]!;
      state.ring = palette[(n + 2) % 4]!;
      label.textContent = `Color accent ${state.accent}`;
      rebuild();
      await stage.wait(500);
    }, 0);
  });
  return stage.dispose;
};

export default mount;
