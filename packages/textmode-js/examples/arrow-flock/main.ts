// Arrow flock: boids built from TextmodeVector steering, each drawn as one '>' glyph rotated to its heading
import { textmode, type TextmodeVector } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Boid {
  pos: TextmodeVector;
  vel: TextmodeVector;
  hue: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The flock follows the mouse. Each glyph is rotated with charRotation(heading).' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), seed: 'flock' }));
  stage.ghost(t);

  const boids: Boid[] = [];
  const count = stage.preview ? 45 : 110;

  t.setup(() => {
    const { cols, rows } = t.grid!;
    for (let i = 0; i < count; i++) {
      boids.push({
        pos: t.createVector(t.random(-cols / 2, cols / 2), t.random(-rows / 2, rows / 2)),
        vel: t.createVector(t.random(-1, 1), t.random(-1, 1)).setMag(0.3),
        hue: t.random(150, 220),
      });
    }
  });

  t.draw(() => {
    t.background(4, 6, 16);
    const { cols, rows } = t.grid!;
    const mouseIn = Number.isFinite(t.mouse.x) && Number.isFinite(t.mouse.y);
    const target = mouseIn ? t.createVector(t.mouse.x, t.mouse.y) : t.createVector(0, 0);

    for (const b of boids) {
      // Three steering rules over nearby boids: keep apart, match velocity, move to the centre.
      const sep = t.createVector();
      const align = t.createVector();
      const centre = t.createVector();
      let n = 0;
      for (const o of boids) {
        const d = b.pos.dist(o.pos);
        if (o === b || d > 6) continue;
        n++;
        align.add(o.vel);
        centre.add(o.pos);
        if (d < 2) sep.add(b.pos.copy().sub(o.pos).div(Math.max(d, 0.1)));
      }
      const steer = t.createVector();
      if (n > 0) {
        steer.add(align.div(n).sub(b.vel).mult(0.05));
        steer.add(centre.div(n).sub(b.pos).mult(0.004));
        steer.add(sep.mult(0.05));
      }
      steer.add(target.copy().sub(b.pos).setMag(0.012));
      b.vel.add(steer).limit(0.45);
      b.pos.add(b.vel);
      // Wrap at the edges of the grid.
      if (b.pos.x < -cols / 2) b.pos.x += cols;
      if (b.pos.x > cols / 2) b.pos.x -= cols;
      if (b.pos.y < -rows / 2) b.pos.y += rows;
      if (b.pos.y > rows / 2) b.pos.y -= rows;

      t.push();
      t.translate(Math.round(b.pos.x), Math.round(b.pos.y));
      t.char('>');
      t.charRotation(b.vel.heading());
      t.colorMode('hsb', 360, 100, 100);
      t.charColor(b.hue, 60, 100);
      t.colorMode('rgb');
      t.point();
      t.pop();
    }
  });

  return stage.dispose;
};

export default mount;
