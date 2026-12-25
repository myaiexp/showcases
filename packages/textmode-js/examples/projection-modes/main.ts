// Perspective and orthographic: a row of identical boxes at different depths under each projection
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Under ortho() the far boxes keep their size; perspective() shrinks them with distance.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));
  let ortho = false;
  let fov = 60;
  stage.toggle('Orthographic', { checked: false, onChange: (v) => (ortho = v) });
  stage.slider('Field of view (degrees)', { min: 20, max: 110, step: 1, value: fov, onInput: (v) => (fov = v) });
  if (stage.preview) stage.every(2200, (i) => (ortho = i % 2 === 1));

  t.draw(() => {
    t.background(8, 12, 26);
    // Projection resets every frame, so it is chosen here, before any 3D drawing.
    if (ortho) t.ortho();
    else t.perspective(fov, 0.1, 1000);
    stage.say(ortho ? 't.ortho()' : `t.perspective(${fov}, 0.1, 1000)`);
    const u = t.grid!.rows * 0.2;
    t.camera(u * 2.5, -u * 2, u * 5, 0, 0, -u * 4, 0, 1, 0);
    t.char('#');
    t.charColor(255, 200, 120);
    t.cellColor(40, 20, 60);
    for (let i = 0; i < 6; i++) {
      t.push();
      t.translate(-u * 3 + i * u * 1.3, 0, -i * u * 1.6);
      t.rotateY(t.frameCount * 0.5 + i * 20);
      t.box(u * 0.8);
      t.pop();
    }
  });

  return stage.dispose;
};

export default mount;
