// A drifting Perlin flow field from Create.noisePts, ridden by hundreds of trails
import { CanvasSpace, Const, Create, Num, Pt, type Group, type Noise } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: particles flow around it. The field drifts as its noise is stepped.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0b0f1c', retina: true }));
  const form = space.getForm();
  const BG = '#0b0f1c';
  space.refresh(false); // keep the last frame, so each frame can add to the trails

  let field: Group = new Pt() as unknown as Group;
  let cols = 0;
  let rows = 0;
  let parts: Pt[] = [];
  let trail: Pt[] = [];
  let showField = false;

  space.add({
    start: () => {
      Num.seed('noise-flow-field');
      const cell = stage.preview ? 18 : 14;
      cols = Math.ceil(space.width / cell);
      rows = Math.ceil(space.height / cell);
      // a grid of points, then one Noise Pt per grid point, each offset along the field
      const grid = Create.gridPts(space.innerBound, cols, rows);
      field = Create.noisePts(grid, 0.13, 0.13, rows, cols);
      parts = Array.from(Create.distributeRandom(space.innerBound, stage.preview ? 140 : 420));
      trail = parts.map((p) => p.clone());
      form.fillOnly(BG).rect(space.innerBound);
    },

    animate: (time) => {
      if (!field.length) return;
      // the trails: paint the last frame over with a nearly clear wash instead of wiping it
      form.fillOnly('rgba(11,15,28,0.07)').rect(space.innerBound);

      // drift the field: Noise.step adds a little to its noise coordinates
      for (const n of field) (n as Noise).step(0.004, 0.0026);

      if (showField) {
        field.forEach((n) => {
          const a = (n as Noise).noise2D() * Const.two_pi * 1.4;
          const seg = new Pt(8, 0).toAngle(a).add(n);
          form.strokeOnly('rgba(255,255,255,0.18)', 1).line([n, seg]);
        });
      }

      parts.forEach((p, i) => {
        trail[i]!.to(p);
        const c = Math.min(cols - 1, Math.max(0, Math.floor((p.x / space.width) * cols)));
        const r = Math.min(rows - 1, Math.max(0, Math.floor((p.y / space.height) * rows)));
        const a = (field[r * cols + c] as Noise).noise2D() * Const.two_pi * 1.4;
        // a velocity of fixed length turned to the field's angle
        p.add(new Pt(2.4, 0).toAngle(a));

        // the pointer pushes particles aside
        const away = p.$subtract(space.pointer);
        const d = away.magnitude();
        if (d < 80) p.add(away.unit().multiply((80 - d) * 0.08));

        const hue = (((a / Const.two_pi) * 360 + time / 40) % 360 + 360) % 360;
        form.strokeOnly(`hsla(${hue.toFixed(0)},85%,62%,0.85)`, 1.2).line([trail[i]!, p]);

        const out = p.x < 0 || p.y < 0 || p.x > space.width || p.y > space.height;
        if (out || Num.random() < 0.006) {
          p.to(Num.random() * space.width, Num.random() * space.height);
          trail[i]!.to(p);
        }
      });
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.8 });

  stage.toggle('Show field', { checked: showField, onChange: (v) => (showField = v) });
  stage.say('Create.noisePts, Noise.step, Noise.noise2D');
  return stage.dispose;
};

export default mount;
