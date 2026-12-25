// 3D transform stack: nested push/translate/rotate/pop builds a planet with a moon and a ring
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each push() saves the current transform; the moon inherits the planet’s spin through it.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));
  let tilt = 25;
  let orbit = 1;
  stage.slider('Tilt (degrees)', { min: 0, max: 90, step: 1, value: tilt, onInput: (v) => (tilt = v) });
  stage.slider('Moon speed', { min: 0, max: 4, step: 0.1, value: orbit, onInput: (v) => (orbit = v) });

  t.draw(() => {
    t.background(4, 6, 18);
    const r = t.grid!.rows * 0.2;
    t.ambientLight(50);
    t.pointLight(255, 230, 200, -r * 3, -r * 3, r * 5);
    t.rotateX(tilt);

    t.push(); // the planet, spinning about its own axis
    t.rotateY(t.frameCount * 0.6);
    t.char('o');
    t.charColor(120, 200, 255);
    t.cellColor(10, 30, 70);
    t.sphere(r);

    t.push(); // the moon: translate out of the planet's frame, then spin in it
    t.rotateY(t.frameCount * 2 * orbit);
    t.translate(r * 2, 0, 0);
    t.rotateX(t.frameCount * 3);
    t.char('*');
    t.charColor(255, 230, 160);
    t.cellColor(60, 40, 10);
    t.sphere(r * 0.3);
    t.pop();
    t.pop();

    t.push(); // a ring around it, outside the planet's spin
    t.rotateX(90);
    t.char('=');
    t.charColor(255, 180, 120);
    t.cellColor(40, 20, 10);
    t.torus(r * 1.6, r * 0.08);
    t.pop();
  });

  return stage.dispose;
};

export default mount;
