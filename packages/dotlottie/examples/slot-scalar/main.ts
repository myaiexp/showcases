// setScalarSlot: three scalar slots, set to fixed numbers or animated with keyframes
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, readout, slider } from '../../shared/controls.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, width: 380, hint: 'ringWidth is a stroke width, opacity is the star layer’s 0 to 100, spin is its rotation in degrees.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: slotsLab({ spin: false }), autoplay: true, loop: true }));
  const label = caption(stage, 'setScalarSlot');
  const out = readout(stage);

  const set = (id: string, v: number): void => {
    dotLottie.setScalarSlot(id, v);
    label.textContent = `setScalarSlot('${id}', ${v})`;
  };
  slider(stage, 'ringWidth', 1, 40, 1, 8, (v) => set('ringWidth', v));
  slider(stage, 'opacity', 0, 100, 1, 100, (v) => set('opacity', v));
  slider(stage, 'spin', 0, 360, 1, 0, (v) => set('spin', v));
  button(stage, 'animate spin', () => {
    // Keyframes use the animation's frames: this slot now turns once every 180 of them.
    dotLottie.setScalarSlot('spin', [{ t: 0, s: 0, o: { x: [0], y: [0] }, i: { x: [1], y: [1] } }, { t: 180, s: 360 }]);
    label.textContent = "setScalarSlot('spin', [{ t: 0, s: 0 }, { t: 180, s: 360 }])";
    if (out) out.textContent = `getSlot('spin') → ${JSON.stringify(dotLottie.getSlot('spin'))}`;
  });

  if (stage.preview) {
    let t = 0;
    dotLottie.addEventListener('load', () => stage.every(50, () => {
      t += 0.07;
      dotLottie.setScalarSlot('ringWidth', 4 + 16 * (0.5 + 0.5 * Math.sin(t)));
      dotLottie.setScalarSlot('spin', (t * 40) % 360);
      dotLottie.setScalarSlot('opacity', 55 + 45 * Math.sin(t * 0.6));
      label.textContent = `spin ${Math.round((t * 40) % 360)}°  ringWidth ${(4 + 16 * (0.5 + 0.5 * Math.sin(t))).toFixed(0)}`;
    }));
  }
  return stage.dispose;
};

export default mount;
