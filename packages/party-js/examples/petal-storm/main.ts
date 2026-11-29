// Petal storm: petals that glide on gusts, using drag's edge ratio for the flutter
import { type Behavior, createEffect, createLighting, drag, emitFrom, fade, gradient, gravity, randomOrientation, randomSpin, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, background: 'linear-gradient(#1d2140, #4b3a5e 60%, #7a5c6e)' });
  let edgeRatio = 0.15;

  // A petal: two curves meeting in a point, drawn into the 1×1 shape box (longer side = 1).
  function petalPath(): Path2D {
    const p = new Path2D();
    p.moveTo(0, -0.5);
    p.bezierCurveTo(0.32, -0.25, 0.28, 0.3, 0, 0.5);
    p.bezierCurveTo(-0.28, 0.3, -0.32, -0.25, 0, -0.5);
    return p;
  }

  // Gusts: a breeze that swells and dies on a slow wave, the same for every petal. The wave is
  // computed on a timer, so the behavior itself only reads a number (it runs 120×/s per petal).
  let wave = 1;
  stage.every(50, () => (wave = 0.55 + 0.45 * Math.sin(performance.now() / 900)));
  function gusts(strength: number): Behavior {
    return (p, c) => {
      p.velocity = { ...p.velocity, x: p.velocity.x + strength * wave * c.dt };
    };
  }

  function start() {
    const petal = petalPath();
    return stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: -40, y: stage.height * 0.3 },
        schedule: { loops: Infinity, rate: stage.preview ? 14 : 28 },
        particleInit: {
          // A tall strip along the left edge, so petals enter at every height.
          position: emitFrom({ type: 'rect', width: 20, height: stage.height * 1.1 }),
          orientation: randomOrientation(),
          angularVelocity: randomSpin(90, 300),
          size: range(12, 20),
          color: gradient(['#ffd6e4', '#ff9fc0', '#f37aa8']),
          shape: { type: 'path', path: petal },
          lifetime: range(5, 8),
        },
        // With an edge ratio below 1 a tilted petal turns part of its fall into a sideways
        // glide, and the glide flips as it tumbles: that is the flutter.
        behaviors: [gravity(120), drag(range(1.6, 2.4), edgeRatio), gusts(300), fade(0.3, 1)],
        lighting: createLighting({ ambient: 0.55, peak: 1.25 }),
      }),
    );
  }

  let effect = start();

  // edgeRatio is fixed when the behavior is made, so a new value restarts the stream.
  slider(stage, 'edgeRatio', 0.05, 1, 0.05, edgeRatio, (v) => {
    edgeRatio = v;
    effect.end();
    effect = start();
  }, (v) => v.toFixed(2));
  return stage.dispose;
};

export default mount;
