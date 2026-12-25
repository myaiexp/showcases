// Six 3D primitives: box, sphere, torus, cone, cylinder and ellipsoid, each a mesh of character cells
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Sizes are in cells, so the shapes scale with the grid.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));
  let speed = 1;
  stage.slider('Spin speed', { min: 0, max: 3, step: 0.1, value: 1, onInput: (v) => (speed = v) });

  t.draw(() => {
    t.background(8, 10, 24);
    const r = t.grid!.rows * 0.15;
    t.ambientLight(60);
    t.pointLight(255, 240, 220, 0, -r * 3, r * 6);
    const shapes: [string, () => void][] = [
      ['box', () => t.box(r * 1.6, r * 1.6, r * 1.6)],
      ['sphere', () => t.sphere(r)],
      ['torus', () => t.torus(r, r * 0.4)],
      ['cone', () => t.cone(r, r * 2)],
      ['cylinder', () => t.cylinder(r * 0.8, r * 2)],
      ['ellipsoid', () => t.ellipsoid(r * 1.3, r * 0.8, r * 0.6)],
    ];
    shapes.forEach(([, draw], i) => {
      t.push();
      // Three shapes per row, two rows, centred on the grid.
      t.translate(((i % 3) - 1) * t.grid!.cols * 0.3, (Math.floor(i / 3) - 0.5) * t.grid!.rows * 0.45, 0);
      t.rotateX(t.frameCount * 0.7 * speed);
      t.rotateY(t.frameCount * 1.1 * speed);
      t.char('#%*+=o'[i]!);
      t.charColor(255);
      t.cellColor(20 + i * 12, 30, 70 - i * 6);
      draw();
      t.pop();
    });
  });

  return stage.dispose;
};

export default mount;
