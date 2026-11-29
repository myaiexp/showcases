// Invalid shape options throw a PartyJSError when the effect is created
import { createEffect, fade, PartyJSError, type ParticleShape } from 'party-js';
import type { Mount } from '@/types.ts';
import { log, select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const CASES: Record<string, ParticleShape> = {
  'polygon, 5 sides': { type: 'polygon', sides: 5 },
  'polygon, 2 sides': { type: 'polygon', sides: 2 },
  'square, cornerRadius -1': { type: 'square', cornerRadius: -1 },
  'star, innerRadius 0': { type: 'star', innerRadius: 0 },
  'star, 4 points': { type: 'star', points: 4 },
};
type CaseName = keyof typeof CASES;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Shapes from a sampler are checked when a particle spawns instead.' });
  const write = log(stage, 4);

  function tryShape(name: CaseName): void {
    try {
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x: stage.width / 2, y: stage.height / 2 },
          schedule: { bursts: [{ count: 1 }] },
          particleInit: { size: 90, color: '#34d399', shape: CASES[name]!, lifetime: 2 },
          behaviors: [fade(0.1, 0.6)],
        }),
      );
      stage.say(`${name}: created, drawing`);
      write(`ok     ${name}`);
    } catch (err) {
      if (!(err instanceof PartyJSError)) throw err;
      stage.say(err.message, 'warn');
      write(`throws ${name}: PartyJSError`);
    }
  }
  const names = Object.keys(CASES);
  let n = 0;
  stage.demo(1800, () => tryShape(names[n++ % names.length]!));
  select(stage, 'shape', names, (v) => tryShape(v));
  return stage.dispose;
};

export default mount;
