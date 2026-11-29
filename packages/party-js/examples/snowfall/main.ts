// Snowfall: an endless stream of tumbling crystals that sway in a live wind
import { type Behavior, createEffect, drag, emitFrom, fade, gravity, type Particle, pick, randomOrientation, randomSpin, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

// A six-armed crystal drawn in shape space (a 1×1 box around 0, 0). fillStyle is already the
// particle's lit colour, so the strokes take it over.
const crystal = {
  type: 'custom' as const,
  draw(g: CanvasRenderingContext2D) {
    g.strokeStyle = g.fillStyle;
    g.lineWidth = 0.07;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const [cx, cy] = [Math.cos(a), Math.sin(a)];
      g.moveTo(0, 0);
      g.lineTo(cx * 0.5, cy * 0.5);
      // two small barbs on each arm
      for (const s of [-1, 1]) {
        g.moveTo(cx * 0.3, cy * 0.3);
        g.lineTo(cx * 0.3 + Math.cos(a + s * 0.8) * 0.15, cy * 0.3 + Math.sin(a + s * 0.8) * 0.15);
      }
    }
    g.stroke();
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    height: 440,
    background: 'linear-gradient(#0b1630, #1c2f55 70%, #33476e)',
    hint: 'The rate and the wind are read again while the effect runs.',
  });
  let perSecond = stage.preview ? 14 : 30;
  let wind = 15; // px/s to the right, shared by every flake

  // Each flake swings on its own wave: a phase stored per particle when it spawns (from the
  // effect's rng, so a seed would still replay it), read on every step.
  function sway(amplitude: number): Behavior {
    const phase = new WeakMap<Particle, number>();
    return {
      init: (p, c) => void phase.set(p, c.rng() * Math.PI * 2),
      update: (p) => {
        const swing = Math.cos(p.age * 1.4 + (phase.get(p) ?? 0)) * amplitude;
        p.velocity = { ...p.velocity, x: swing + wind };
      },
    };
  }

  stage.own(
    createEffect({
      canvas: stage.canvas,
      origin: { x: stage.width / 2, y: -12 },
      // loops: Infinity never ends by itself; rate is a live value, so the slider takes effect at once.
      schedule: { loops: Infinity, rate: () => perSecond },
      particleInit: {
        position: emitFrom({ type: 'rect', width: stage.width + 120, height: 4 }),
        orientation: randomOrientation(),
        angularVelocity: randomSpin(30, 120),
        size: pick([4, 5, 6, 12, 16], [3, 3, 2, 1, 1]),
        color: pick(['#ffffff', 'oklch(0.93 0.04 240)']),
        shape: pick([{ type: 'circle' }, crystal], [3, 1]),
        lifetime: range(8, 11),
      },
      // Gravity over drag gives a terminal velocity of 70 / 1.2 ≈ 58 px/s.
      behaviors: [gravity(70), drag(range(1, 1.4)), sway(22), fade(0.8, 1.5)],
    }),
  );

  slider(stage, 'flakes/s', 0, 80, 1, perSecond, (v) => (perSecond = v));
  slider(stage, 'wind', -80, 80, 1, wind, (v) => (wind = v), (v) => `${v} px/s`);
  if (stage.preview) stage.every(3000, () => (wind = -wind));
  return stage.dispose;
};

export default mount;
