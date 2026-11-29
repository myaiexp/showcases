// Custom effects: wrap createEffect in fountain(target, options) like a built-in
import { cone, createEffect, drag, fade, gravity, measureTarget, pick, range } from 'party-js';
import type { Effect, EffectTarget } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface FountainOptions {
  canvas: HTMLCanvasElement;
  rate?: number;
  colors?: string[];
  power?: number;
}

// The reusable effect: a target and options in, the running Effect out.
function fountain(target: EffectTarget, options: FountainOptions): Effect {
  const { canvas, rate = 40, colors = ['#7dd3fc', '#38bdf8', '#0ea5e9'], power = 800 } = options;
  const { origin } = measureTarget(target, canvas);
  return createEffect({
    canvas,
    origin,
    schedule: { rate, loops: Infinity },
    particleInit: {
      velocity: cone(90, 14, range(power * 0.85, power * 1.15)),
      size: range(4, 8),
      color: pick(colors),
      shape: { type: 'circle' },
      lifetime: 2,
    },
    behaviors: [gravity(1300 * (power / 800) ** 2), drag(0.3), fade(0, 0.3)],
    lighting: null,
  });
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The same function, two targets and two sets of options. Click a button to toggle its fountain.' });
  stage.scene.style.flexDirection = 'row';
  stage.scene.style.gap = stage.preview ? '60px' : '160px';
  const k = stage.height / 420;
  const left = stage.button('blue');
  const right = stage.button('pink');
  const running = new Map<HTMLElement, Effect>();

  const toggle = (btn: HTMLElement, make: () => Effect): void => {
    const old = running.get(btn);
    if (old) {
      old.end();
      running.delete(btn);
    } else running.set(btn, stage.own(make()));
  };
  left.addEventListener('click', () => toggle(left, () => fountain(left, { canvas: stage.canvas, rate: 60, power: 800 * k })));
  right.addEventListener('click', () =>
    toggle(right, () => fountain(right, { canvas: stage.canvas, rate: 30, colors: ['#f9a8d4', '#f472b6'], power: 650 * k })),
  );

  if (stage.preview) {
    stage.repeat(async () => {
      stage.press(left);
      await stage.wait(500);
      stage.press(right);
      await stage.wait(2200);
      stage.press(left);
      stage.press(right);
      await stage.wait(1800);
    }, 100);
  } else {
    stage.demo(0, () => {
      left.click();
      right.click();
    });
  }
  return stage.dispose;
};

export default mount;
