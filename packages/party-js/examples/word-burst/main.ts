// Word burst: letters spawn in a row as text shapes, hold still, then blow apart
import { type Behavior, cone, createEffect, drag, fade, gravity, type Particle, randomHue, randomSpin, range, type Vec3 } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const WORDS = ['HOORAY', 'PARTY', 'YOU WON', 'NICE!', 'BRAVO'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400, hint: 'Type a word and press Enter.' });
  const size = stage.preview ? 30 : 56;
  const input = document.createElement('input');
  Object.assign(input, { value: 'HOORAY', maxLength: 12 });
  input.style.cssText = 'position:absolute;bottom:14px;width:180px;text-align:center';
  if (!stage.preview) stage.scene.append(input);

  // Hold: each letter keeps its sampled velocity and spin aside and stays put for `seconds`,
  // then gets them back. Listed after gravity, it also cancels gravity while holding.
  function hold(seconds: number): Behavior {
    const kept = new WeakMap<Particle, [Vec3, Vec3]>();
    return {
      init: (p) => void kept.set(p, [p.velocity, p.angularVelocity]),
      update: (p) => {
        const saved = kept.get(p);
        if (!saved) return;
        if (p.age < seconds) {
          p.velocity = { x: 0, y: 0, z: 0 };
          p.angularVelocity = { x: 0, y: 0, z: 0 };
        } else {
          [p.velocity, p.angularVelocity] = saved;
          kept.delete(p);
        }
      },
    };
  }

  function burst(word: string): void {
    const letters = [...word];
    const gap = size * 0.9;
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.45 },
        schedule: { bursts: [{ count: letters.length }] },
        particleInit: {
          // One particle per letter: ctx.index picks both the letter and its slot in the row.
          position: (s) => ({ x: (s.index - (letters.length - 1) / 2) * gap, y: 0, z: 0 }),
          shape: (s) => ({ type: 'text', text: letters[s.index]!, font: 'Georgia, serif' }),
          velocity: cone(90, 75, range(260, 520)),
          angularVelocity: randomSpin(180, 540),
          size,
          color: randomHue({ l: 0.78, c: 0.15 }),
          lifetime: 2.6,
        },
        behaviors: [gravity(900), hold(0.9), drag(0.8), fade(0.15, 0.6)],
      }),
    );
  }

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && input.value.trim()) burst(input.value.trim().toUpperCase());
  });

  let n = 0;
  stage.demo(2800, () => burst(stage.preview ? WORDS[n++ % WORDS.length]! : input.value.toUpperCase()));
  return stage.dispose;
};

export default mount;
