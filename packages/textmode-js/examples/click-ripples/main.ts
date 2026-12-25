// Click ripples: every press drops a ring wave into a field of glyphs; the mouse stirs a bright wake
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Ripple {
  x: number;
  y: number;
  born: number;
  hue: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click anywhere to drop a ripple. Move the mouse to stir the surface.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));
  // Cards have no pointer: the stage moves a scripted mouse and clicks every 1.4 s.
  stage.ghost(t, { clickEvery: 1400 });

  const ramp = t.createGlyphRamp(' .-~=+*%#@');
  const ripples: Ripple[] = [];

  // Mouse positions arrive in the same centred cell coordinates the drawing uses.
  t.mousePressed((data) => {
    ripples.push({ x: data.position.x, y: data.position.y, born: t.secs, hue: t.random(360) });
    if (ripples.length > 8) ripples.shift();
  });

  t.draw(() => {
    t.background(2, 4, 12);
    const { cols, rows } = t.grid!;
    const mouseIn = Number.isFinite(t.mouse.x) && Number.isFinite(t.mouse.y);
    t.colorMode('hsb', 360, 100, 100);

    for (let y = -Math.floor(rows / 2); y <= rows / 2; y++) {
      for (let x = -Math.floor(cols / 2); x <= cols / 2; x++) {
        // Sum every ring: a sine of distance minus age, fading as the ring grows.
        let height = 0;
        let hue = 200;
        for (const r of ripples) {
          const age = t.secs - r.born;
          // Cells are about twice as tall as wide, so y distances count double.
          const d = t.dist(x, y * 2, r.x, r.y * 2);
          const front = d - age * 18;
          if (front > 0 || front < -30) continue;
          const wave = Math.cos(front * 0.6) * Math.exp(front * 0.08) * Math.max(0, 1 - age / 4);
          if (Math.abs(wave) > Math.abs(height)) hue = r.hue;
          height += wave;
        }
        // The wake: cells near the mouse light up.
        if (mouseIn) height += Math.max(0, 1 - t.dist(x, y * 2, t.mouse.x, t.mouse.y * 2) / 6);
        const v = t.constrain(Math.abs(height), 0, 1);
        if (v < 0.05) continue;
        t.char(ramp.at(v));
        t.charColor(hue, 70 - v * 40, 50 + v * 50);
        t.push();
        t.translate(x, y);
        t.point();
        t.pop();
      }
    }
    t.colorMode('rgb');
  });

  return stage.dispose;
};

export default mount;
