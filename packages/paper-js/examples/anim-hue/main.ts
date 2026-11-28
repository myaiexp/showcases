// Animating a color: fillColor.hue grows a little on every frame and wraps around
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Three circles with the same color and different phase: hue += speed on every frame.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  let speed = 1;
  const circles = [0, 1, 2].map((i) => new Path.Circle({ center: [120 + i * 160, 200], radius: 70, fillColor: new Color({ hue: i * 120, saturation: 0.75, brightness: 1 }) }));
  scope.view.onFrame = () => {
    // Paper wraps hue into 0..360 itself.
    for (const c of circles) c.fillColor!.hue += speed;
  };
  slider(stage, 'hue per frame', -5, 5, 0.25, speed, (v) => (speed = v));
  return stage.dispose;
};

export default mount;
