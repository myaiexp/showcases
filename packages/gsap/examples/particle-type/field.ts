// Particle Type: the pointer field and idle drift, computed on the gsap ticker over all sprites
import type { Stage } from './stage.ts';

export interface Field {
  move(x: number, y: number, pressed: boolean, touch: boolean): void;
  leave(): void;
  /** One frame: `dt` in seconds, `t` the elapsed seconds. */
  tick(dt: number, t: number): void;
}

/**
 * The home position stays in sprite.x/y (tweened by PixiPlugin and Physics2D). The field never
 * writes those: it eases an offset per dot and shows it through sprite.pivot, so the tweens and
 * the pointer do not fight.
 */
export function createField(stage: Stage, radius: () => number): Field {
  let mx = 0;
  let my = 0;
  let on = false;
  let power = 1;
  return {
    move(x, y, pressed, touch) {
      mx = x;
      my = y;
      on = true;
      power = (pressed ? 1.8 : 1) * (touch ? 1.3 : 1);
    },
    leave() {
      on = false;
    },
    tick(dt, t) {
      const R = radius() * power;
      const k = 1 - Math.exp(-dt * 8); // how fast an offset eases toward its target
      for (const d of stage.dots) {
        const s = d.sprite;
        let px = 0;
        let py = 0;
        if (on) {
          const dx = s.x - mx;
          const dy = s.y - my;
          const d2 = dx * dx + dy * dy;
          if (d2 < R * R && d2 > 0.01) {
            const dist = Math.sqrt(d2);
            const f = 1 - dist / R;
            const push = f * f * R * 0.8;
            px = (dx / dist) * push;
            py = (dy / dist) * push;
          }
        }
        // a small shimmer on the word, a wide wander for the dots resting off it
        const amp = d.live ? 0.8 : 9;
        px += Math.sin(t * 0.9 + d.phase * 6.283) * amp;
        py += Math.cos(t * 0.7 + d.phase * 9.1) * amp;
        d.ox += (px - d.ox) * k;
        d.oy += (py - d.oy) * k;
        const sc = Math.max(0.02, s.scale.x);
        s.pivot.set(-d.ox / sc, -d.oy / sc);
      }
    },
  };
}
