// A few hundred Boids steered by Create.flock and Flock.step, scattered or drawn in by the pointer
import { CanvasSpace, Color, Create, Num, Pt, type Boid, type Flock } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer through the flock. Switch it between a predator and a magnet.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0b0f1c', retina: true }));
  const form = space.getForm();

  // One colour per heading: the hue follows the direction a boid is flying.
  const palette = Array.from({ length: 36 }, (_, i) => Color.oklch(0.82, 0.15, i * 10).toMode('rgb', true).hex);

  let flock: Flock;
  let boids: Boid[] = []; // a Flock is typed as a Group of Pt, but every element is a Boid
  let mode = 'scare';
  let reach = stage.preview ? 70 : 110;

  space.add({
    start: () => {
      Num.seed('flock-murmuration');
      const count = stage.preview ? 110 : 320;
      flock = Create.flock(Create.distributeRandom(space.innerBound, count), {
        bound: space.innerBound,
        boundary: 'steer',
        perception: 46,
        separation: 22,
        maxSpeed: 150,
        minSpeed: 60,
        maxForce: 260,
        separateWeight: 1.6,
      });
      boids = flock as unknown as Boid[];
    },

    animate: (_time, ftime) => {
      if (!flock) return;
      const pointer = space.pointer;

      // The pointer pushes or pulls every boid inside its reach, by editing the boid's velocity.
      for (const b of boids) {
        const away = b.$subtract(pointer);
        const d = away.magnitude();
        if (d < reach && d > 0.001) {
          const k = (1 - d / reach) * (mode === 'scare' ? 3.2 : -1.6);
          b.velocity.add(away.divide(d).multiply(k));
        }
      }
      flock.step(ftime);

      for (const b of boids) {
        const h = b.heading;
        const hue = Math.floor((Num.boundValue((h * 180) / Math.PI, 0, 360)) / 10);
        const fwd = new Pt(Math.cos(h), Math.sin(h));
        const tail = b.$subtract(fwd.$multiply(5 + b.speed / 14));
        const nose = b.$add(fwd.$multiply(5));
        const side = new Pt(-fwd.y, fwd.x).multiply(2.4);
        form.fillOnly(palette[hue]!).polygon([nose, b.$add(side).subtract(fwd.$multiply(3)), tail, b.$subtract(side).subtract(fwd.$multiply(3))]);
      }
      form.strokeOnly(mode === 'scare' ? 'rgba(255,120,120,0.5)' : 'rgba(120,255,200,0.5)', 1.5).point(pointer, reach, 'circle');
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.1, margin: 0.08 });

  stage.select('Pointer is', {
    options: [
      { value: 'scare', label: 'a predator' },
      { value: 'draw', label: 'a magnet' },
    ],
    value: mode,
    onChange: (v) => (mode = v),
  });
  stage.slider('Reach', { min: 40, max: 220, step: 5, value: reach, onInput: (v) => (reach = v) });
  stage.slider('Cohesion', { min: 0, max: 3, step: 0.1, value: 1, onInput: (v) => flock && (flock.cohesionWeight = v) });
  stage.slider('Separation', { min: 0, max: 4, step: 0.1, value: 1.6, onInput: (v) => flock && (flock.separateWeight = v) });
  stage.say(stage.preview ? 'Create.flock, flock.step' : 'Create.flock → flock.step(ftime), then draw each Boid by its heading');
  return stage.dispose;
};

export default mount;
