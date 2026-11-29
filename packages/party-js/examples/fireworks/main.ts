// Fireworks: a rocket climbs on a stream of sparks, then bursts into a shell
import { cone, createEffect, drag, fade, gradient, gravity, measureTarget, pick, range, twinkle } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// One gradient per shell: each spark picks a colour along it (blended in Oklch).
const SHELLS = [
  ['oklch(0.72 0.21 25)', 'oklch(0.92 0.12 75)'],
  ['oklch(0.7 0.17 255)', 'oklch(0.93 0.07 195)'],
  ['oklch(0.8 0.2 145)', 'oklch(0.96 0.1 105)'],
  ['oklch(0.7 0.22 330)', 'oklch(0.9 0.1 285)'],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    height: 460,
    background: 'linear-gradient(#05070f, #141a33)',
    hint: 'Click anywhere in the sky to send a rocket there.',
  });
  const { canvas } = stage;
  const k = stage.height / 460; // speeds scale with the pane, so a card's shells fit too
  let shot = 0;

  function launch(x: number, peakY: number): void {
    const ground = stage.height + 4;
    const climb = ground - peakY;
    const RISE = 0.8; // seconds to the top
    const RATE = 90; // trail sparks per second

    // The rocket: one fixed origin on the ground. Each trail spark spawns higher than the last,
    // since ctx.index / RATE is the time it spawned at (particle space has +y pointing up).
    stage.own(
      createEffect({
        canvas,
        origin: { x, y: ground },
        schedule: { duration: RISE, rate: RATE },
        particleInit: {
          position: (s) => {
            const t = Math.min(s.index / RATE / RISE, 1);
            return { x: 0, y: climb * (1 - (1 - t) ** 2), z: 0 };
          },
          velocity: cone(-90, 30, range(20 * k, 60 * k)),
          size: range(1.5, 3.5),
          color: 'oklch(0.92 0.09 80)',
          shape: { type: 'circle' },
          lifetime: range(0.25, 0.55),
        },
        behaviors: [gravity(180 * k), fade(0, 0.3)],
        lighting: null,
      }),
    );

    // The shell, timed to the top of the climb: a big ring of sparks, then a smaller white crackle.
    const colors = SHELLS[shot++ % SHELLS.length]!;
    stage.after(RISE * 1000, () => {
      stage.own(
        createEffect({
          canvas,
          origin: { x, y: peakY },
          schedule: { bursts: [{ count: 110 }] },
          particleInit: {
            velocity: cone(0, 180, range(150 * k, 250 * k)),
            size: range(2.5, 5),
            color: gradient(colors),
            shape: pick([{ type: 'circle' }, { type: 'star', points: 4, innerRadius: 0.3 }]),
            lifetime: range(1.3, 2.1),
          },
          behaviors: [gravity(90 * k), drag(1.7), fade(0, 0.8), twinkle({ glints: 2 })],
          lighting: null,
        }),
      );
      stage.own(
        createEffect({
          canvas,
          origin: { x, y: peakY },
          schedule: { bursts: [{ time: 0.35, count: 40 }] },
          particleInit: {
            velocity: cone(0, 180, range(30 * k, 90 * k)),
            size: range(1.5, 2.5),
            color: '#fff8e0',
            shape: { type: 'circle' },
            lifetime: range(0.3, 0.7),
          },
          behaviors: [twinkle({ glints: 6, brightness: 1 }), fade(0, 0.2)],
          lighting: null,
        }),
      );
    });
  }

  // Page coordinates in, canvas coordinates out: measureTarget does the conversion.
  stage.scene.addEventListener('click', (event) => {
    const { origin } = measureTarget({ x: event.pageX, y: event.pageY }, canvas);
    launch(origin.x, origin.y);
  });

  stage.demo(1100, () => {
    const x = stage.width * (0.2 + 0.6 * Math.random());
    const y = stage.height * (0.2 + 0.25 * Math.random());
    stage.ghost.click(x, y);
  });
  return stage.dispose;
};

export default mount;
