// The same slot themed by value, by keyframes (hold and eased) and by both at once
import { DotLottie, type Theme } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

const GREEN: [number, number, number] = [0.02, 0.84, 0.63];
const rules: Record<string, Theme> = {
  value: { rules: [{ id: 'accent', type: 'Color', value: GREEN }] },
  keyframes: {
    rules: [{ id: 'accent', type: 'Color', keyframes: [
      { frame: 0, value: [0.94, 0.28, 0.44], hold: true },
      { frame: 60, value: [1, 0.82, 0.4], hold: true },
      { frame: 120, value: [0.07, 0.54, 0.7] },
      { frame: 179, value: [0.94, 0.28, 0.44] } ] }],
  },
  both: {
    rules: [{ id: 'accent', type: 'Color', value: GREEN, keyframes: [
      { frame: 0, value: [0.94, 0.28, 0.44] }, { frame: 90, value: [0.07, 0.54, 0.7] }, { frame: 179, value: [0.94, 0.28, 0.44] } ] }],
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { canvases: 3, height: 260, hint: 'Same animation, same slot. Left: value. Middle: keyframes (two hold steps, then eased). Right: value and keyframes together.' });
  caption(stage, 'value | keyframes | both');
  Object.values(rules).forEach((theme, i) => {
    const dotLottie = stage.own(new DotLottie({ canvas: stage.canvases[i]!, data: slotsLab(), autoplay: true, loop: true }));
    dotLottie.addEventListener('load', () => dotLottie.setThemeData(theme));
  });
  codeBlock(stage, `value:     ${JSON.stringify(rules.value!.rules[0])}\nkeyframes: ${JSON.stringify(rules.keyframes!.rules[0])}\nboth:      ${JSON.stringify(rules.both!.rules[0])}`);
  return stage.dispose;
};

export default mount;
