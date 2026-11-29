// A behavior that throws stops its own effect ("stopped"); other effects carry on
import { cone, createEffect, drag, fade, gravity, measureTarget, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { log } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'The red stream throws at 0.5 s. It is reported in the console and ends "stopped"; blue is unaffected.',
  });
  const write = log(stage, 3);
  stage.scene.style.flexDirection = 'row';
  stage.scene.style.gap = stage.preview ? '50px' : '120px';
  const bad = stage.button('Throws');
  const good = stage.button('Fine');
  const k = stage.height / 420;

  const stream = (from: HTMLElement, color: string, name: string, boom: boolean): void => {
    const effect = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: measureTarget(from, stage.canvas).origin,
        schedule: { duration: 1.5, rate: 30 },
        particleInit: {
          velocity: cone(90, 25, range(400 * k, 700 * k)),
          size: range(5, 8),
          color,
          shape: { type: 'circle' },
          lifetime: 1.2,
        },
        behaviors: [
          gravity(800 * k),
          drag(1.2),
          fade(0, 0.4),
          // A custom behavior is a plain function run on every particle each step.
          (particle) => {
            if (boom && particle.age > 0.5) throw new Error('example: behavior failed on purpose');
          },
        ],
        lighting: null,
      }),
    );
    void effect.finished.then((result) => {
      write(`${name}: finished "${result}"`);
      stage.say(`${name}: "${result}"`, result === 'stopped' ? 'warn' : 'info');
    });
  };
  bad.addEventListener('click', () => stream(bad, '#ef4444', 'red', true));
  good.addEventListener('click', () => stream(good, '#3b82f6', 'blue', false));

  stage.demo(3500, () => {
    stage.press(bad);
    stage.press(good);
  });
  return stage.dispose;
};

export default mount;
