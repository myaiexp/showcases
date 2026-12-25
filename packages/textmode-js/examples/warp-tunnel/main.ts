// Warp tunnel: rings of 3D boxes along the z axis, flown through by a moving perspective camera
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const RINGS = 14;
const GAP = 16;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The boxes stay put: only the camera moves forward and rolls.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 10) }));

  let speed = 30;
  let travel = 0;
  const perRing = stage.preview ? 8 : 12;

  t.draw(() => {
    t.background(0, 0, 6);
    travel += speed * (t.deltaTime() / 1000);
    const { rows } = t.grid!;
    const radius = rows * 0.55;

    // A wide field of view exaggerates depth; the camera looks down -z and rolls its up vector.
    t.perspective(75, 0.1, 1000);
    const roll = t.secs * 0.4;
    t.camera(0, 0, -travel, 0, 0, -travel - 100, Math.sin(roll), Math.cos(roll), 0);

    t.colorMode('hsb', 360, 100, 100);
    // Rings are placed relative to the camera so the tunnel never runs out.
    const first = Math.floor(travel / GAP);
    for (let r = 0; r < RINGS; r++) {
      const index = first + r;
      const z = -index * GAP;
      const depth = r / RINGS;
      for (let i = 0; i < perRing; i++) {
        const a = (i / perRing) * 360 + index * 9;
        t.push();
        t.translate(Math.cos(t.radians(a)) * radius, Math.sin(t.radians(a)) * radius, z);
        t.rotateZ(a);
        t.char(depth < 0.3 ? '#' : depth < 0.6 ? '+' : '.');
        t.charColor((index * 23) % 360, 70, 100 - depth * 70);
        t.cellColor((index * 23) % 360, 80, 30 - depth * 28);
        t.box(radius * 0.35, radius * 0.12, GAP * 0.4);
        t.pop();
      }
    }
    t.colorMode('rgb');
  });

  stage.slider('Speed', { min: 0, max: 120, step: 1, value: speed, onInput: (v) => (speed = v) });

  return stage.dispose;
};

export default mount;
