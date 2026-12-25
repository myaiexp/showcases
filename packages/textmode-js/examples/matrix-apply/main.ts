// Matrices: applyMatrix() rotates and scales with a 4x4 matrix, resetMatrix() clears it
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Sixteen numbers: a rotation in the upper-left, the translation in the last row. Shear is rejected.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let angle = 30;
  const slider = stage.slider('Angle', { min: 0, max: 360, step: 5, value: angle, format: (v) => `${v}\u00b0`, onInput: (v) => (angle = v) });

  t.draw(() => {
    t.background(8, 10, 18);
    const { cols, rows } = t.grid!;
    if (!slider) angle = (t.secs * 60) % 360;
    const s = Math.floor(Math.min(cols * 0.18, rows * 0.4));

    t.push();
    t.translate(-cols * 0.22, 0);
    t.char('#');
    t.charColor(255, 180, 90);
    // A hand-built rotation about z, scaled by 1.5, with a translation of 3 cells in the last row.
    // applyMatrix() accepts affine matrices only: a shear throws.
    const c = Math.cos(t.radians(angle)) * 1.5;
    const n = Math.sin(t.radians(angle)) * 1.5;
    t.applyMatrix(c, n, 0, 0, -n, c, 0, 0, 0, 0, 1, 0, 3, 0, 0, 1);
    t.rect(s, s);
    t.pop();

    t.push();
    t.translate(-cols * 0.1, 0);
    t.rotateZ(45);
    t.scale(2, 0.5);
    // resetMatrix() throws away the translate, rotate and scale above: this square is back at the centre until it is moved again.
    t.resetMatrix();
    t.translate(cols * 0.22, 0);
    t.char('o');
    t.charColor(120, 220, 255);
    t.rect(Math.floor(s / 2), Math.floor(s / 2));
    t.pop();
    stage.say(`applyMatrix(rotation ${Math.round(angle)}\u00b0 x 1.5, translate 3)`);
  });

  return stage.dispose;
};

export default mount;
