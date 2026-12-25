// Ambient and point lights: an even base light plus a coloured point light that circles a sphere
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Ambient light reaches every cell equally; the point light brightens the cells that face it.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));
  let ambient = 30;
  let color = '#ffd8a0';
  stage.slider('Ambient light', { min: 0, max: 255, step: 5, value: ambient, onInput: (v) => (ambient = v) });
  stage.color('Point light colour', { value: color, onInput: (v) => (color = v) });

  t.draw(() => {
    t.background(0);
    const r = t.grid!.rows * 0.3;
    // Lights are frame-scoped: they are set again inside draw() every frame.
    t.ambientLight(ambient);
    const a = t.secs * 1.2;
    // pointLight() accepts a CSS colour string followed by a position.
    t.pointLight(color, Math.cos(a) * r * 2, -r * 0.5, Math.sin(a) * r * 2 + r);
    t.rotateY(t.frameCount * 0.4);
    t.char('#');
    t.charColor(255);
    t.cellColor(30, 30, 40);
    t.sphere(r);
  });

  return stage.dispose;
};

export default mount;
