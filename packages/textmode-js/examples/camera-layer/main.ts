// Per-layer cameras: a layer has its own camera object, so one scene is seen from two views at once
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The base layer keeps the default camera; the overlay layer orbits with its own.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  const view = t.layers.add({ blendMode: t.BLEND_SCREEN, opacity: 0.9 });
  const cam = view.createCamera();
  let speed = 1;
  stage.slider('Orbit speed', { min: 0, max: 4, step: 0.1, value: 1, onInput: (v) => (speed = v) });

  t.draw(() => {
    t.background(6, 8, 22);
    const u = t.grid!.rows * 0.2;
    t.char('.');
    t.charColor(120, 140, 200);
    t.rotateX(60);
    t.rect(u * 7, u * 7);
    t.char('#');
    t.charColor(90, 200, 150);
    t.box(u * 1.4);
  });

  view.draw(() => {
    t.clear();
    const u = view.grid!.rows * 0.2;
    const a = t.secs * 0.8 * speed;
    // The layer's camera is separate state: moving it never touches the base layer.
    cam.setPosition(Math.sin(a) * u * 8, -u * 3, Math.cos(a) * u * 8);
    cam.lookAt(0, 0, 0);
    view.setCamera(cam);
    t.char('o');
    t.charColor(255, 170, 90);
    t.box(u * 1.4);
  });

  return stage.dispose;
};

export default mount;
