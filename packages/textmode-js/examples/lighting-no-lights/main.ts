// Lit and unlit in one frame: noLights() clears the lights so later shapes are drawn flat
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left: drawn while the lights are active. Right: drawn after noLights().' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));
  let lit = true;
  stage.toggle('Lights on for the left shape', { checked: true, onChange: (v) => (lit = v) });

  t.draw(() => {
    t.background(6, 8, 20);
    const r = t.grid!.rows * 0.28;
    const dx = t.grid!.cols * 0.24;
    if (stage.preview) lit = Math.floor(t.secs / 2) % 2 === 0;
    if (lit) {
      t.ambientLight(20);
      t.pointLight(255, 220, 170, Math.cos(t.secs * 1.5) * r * 2 - dx, -r, r * 2);
    }
    t.push();
    t.translate(-dx, 0, 0);
    t.rotateY(t.frameCount * 0.8);
    t.char('#');
    t.charColor(255);
    t.cellColor(30, 40, 90);
    t.sphere(r);
    t.pop();

    // From here on nothing is shaded, whatever was set above.
    t.noLights();
    t.push();
    t.translate(dx, 0, 0);
    t.rotateY(t.frameCount * 0.8);
    t.char('#');
    t.charColor(255);
    t.cellColor(30, 40, 90);
    t.sphere(r);
    t.pop();
  });

  return stage.dispose;
};

export default mount;
