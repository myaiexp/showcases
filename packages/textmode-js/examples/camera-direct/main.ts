// Direct camera calls: camera() sets eye, target and up every frame; lookAt() moves only the target
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Camera state is reset each frame, so camera() belongs in draw().' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));
  let angle = 0;
  let height = 0.35;
  let auto = true;
  stage.toggle('Orbit automatically', { checked: true, onChange: (v) => (auto = v) });
  stage.slider('Orbit angle', { min: 0, max: 360, step: 1, value: 0, onInput: (v) => (angle = v) });
  stage.slider('Eye height', { min: -1, max: 1.5, step: 0.05, value: height, onInput: (v) => (height = v) });

  t.draw(() => {
    t.background(8, 10, 22);
    const d = t.grid!.rows * 2.2;
    if (auto || stage.preview) angle = (t.secs * 30) % 360;
    const a = (angle * Math.PI) / 180;
    // eye position, target point, up vector
    t.camera(Math.sin(a) * d, -height * d * 0.5, Math.cos(a) * d, 0, 0, 0, 0, 1, 0);
    const u = t.grid!.rows * 0.18;
    t.char('#');
    t.charColor(255, 190, 110);
    t.cellColor(30, 20, 50);
    for (let i = -1; i <= 1; i++) {
      t.push();
      t.translate(i * u * 3, 0, 0);
      t.box(u * 1.6, u * (1.4 + i * 0.5), u * 1.6);
      t.pop();
    }
    t.char('.');
    t.charColor(90, 120, 190);
    t.push();
    t.translate(0, u * 1.2, 0);
    t.rotateX(90);
    t.rect(u * 8, u * 8);
    t.pop();
  });

  return stage.dispose;
};

export default mount;
