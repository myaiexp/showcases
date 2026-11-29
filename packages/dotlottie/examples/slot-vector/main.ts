// setVectorSlot on a scale (`size`) and on a position that was keyframed in the file (`dotPos`)
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, slider } from '../../shared/controls.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, width: 380, hint: 'Squash the star with the two scale sliders, then pin the dot or give it a new path.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: slotsLab(), autoplay: true, loop: true }));
  const label = caption(stage, 'setVectorSlot');

  const size = { x: 100, y: 100 };
  const scale = (): void => {
    dotLottie.setVectorSlot('size', [size.x, size.y]);
    label.textContent = `setVectorSlot('size', [${size.x}, ${size.y}])`;
  };
  slider(stage, 'scale x', 20, 220, 1, 100, (v) => { size.x = v; scale(); });
  slider(stage, 'scale y', 20, 220, 1, 100, (v) => { size.y = v; scale(); });
  button(stage, 'pin dot', () => {
    dotLottie.setVectorSlot('dotPos', [200, 60]);
    label.textContent = "setVectorSlot('dotPos', [200, 60])";
  });
  button(stage, 'new path', () => {
    // Keyframed: x/y pairs per frame, with a bounce back to the start.
    dotLottie.setVectorSlot('dotPos', [{ t: 0, s: [60, 360] }, { t: 90, s: [340, 360] }, { t: 180, s: [60, 360] }]);
    label.textContent = "setVectorSlot('dotPos', [{ t: 0, s: [60, 360] }, …])";
  });
  button(stage, 'reset', () => {
    dotLottie.resetSlot('dotPos');
    label.textContent = "resetSlot('dotPos')";
  });

  if (stage.preview) {
    let t = 0;
    dotLottie.addEventListener('load', () => stage.every(50, () => {
      t += 0.08;
      size.x = 100 + 60 * Math.sin(t);
      size.y = 100 + 60 * Math.cos(t * 1.3);
      dotLottie.setVectorSlot('size', [size.x, size.y]);
      dotLottie.setVectorSlot('dotPos', [200 + 130 * Math.cos(t), 190 + 130 * Math.sin(t)]);
      label.textContent = `size [${size.x.toFixed(0)}, ${size.y.toFixed(0)}]`;
    }));
  }
  return stage.dispose;
};

export default mount;
