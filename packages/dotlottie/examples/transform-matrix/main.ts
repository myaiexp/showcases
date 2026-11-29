// setTransform() / getTransform(): a 3×3 matrix over the animation
import { DotLottie, type Transform } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, readout, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await lottieJson('dodecahedron');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const out = readout(stage);
  const label = caption(stage, 'identity');
  const t = { angle: 0, scale: 1, dx: 0 };

  const apply = (): void => {
    const rad = (t.angle * Math.PI) / 180;
    const cos = Math.cos(rad) * t.scale;
    const sin = Math.sin(rad) * t.scale;
    // Rotate and scale about the canvas centre: p' = R·S·(p - c) + c, then shift.
    const cx = stage.canvas.width / 2;
    const cy = stage.canvas.height / 2;
    const matrix: Transform = [cos, -sin, cx - (cos * cx - sin * cy) + t.dx, sin, cos, cy - (sin * cx + cos * cy), 0, 0, 1];
    dotLottie.setTransform(matrix);
    const back = dotLottie.getTransform();
    label.textContent = `rotate ${t.angle.toFixed(0)}° · scale ${t.scale.toFixed(2)}`;
    if (out) out.textContent = `setTransform([${matrix.map((n) => n.toFixed(2)).join(', ')}])\ngetTransform() → [${back?.map((n) => n.toFixed(2)).join(', ')}]`;
  };
  slider(stage, 'rotate', -180, 180, 1, 0, (v) => ((t.angle = v), apply()), (v) => `${v}°`);
  slider(stage, 'scale', 0.3, 2, 0.05, 1, (v) => ((t.scale = v), apply()), (v) => v.toFixed(2));
  slider(stage, 'shift x', -200, 200, 5, 0, (v) => ((t.dx = v), apply()), (v) => `${v}px`);
  button(stage, 'Identity', () => {
    Object.assign(t, { angle: 0, scale: 1, dx: 0 });
    apply();
  });

  if (stage.preview) {
    let n = 0;
    stage.every(40, () => {
      if (!dotLottie.isLoaded) return;
      n += 0.05;
      t.angle = Math.sin(n) * 40;
      t.scale = 0.8 + Math.sin(n * 1.7) * 0.25;
      apply();
    });
  }
  return stage.dispose;
};

export default mount;
