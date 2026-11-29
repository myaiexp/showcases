// Emoji reactions: each button bursts its own emoji upwards as text shapes
import { cone, createEffect, drag, emitFrom, fade, gravity, measureTarget, randomOrientation, randomSpin, range, scale } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const REACTIONS = ['👍', '❤️', '😂', '🎉', '🔥', '👀'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Pick a reaction.' });
  const row = document.createElement('div');
  row.style.cssText = `display:flex;gap:${stage.preview ? 4 : 10}px;margin-top:${stage.preview ? 120 : 280}px`;
  stage.scene.append(row);

  const buttons = REACTIONS.map((emoji) => {
    const b = stage.button(emoji, row);
    b.style.cssText = `font-size:${stage.preview ? 16 : 24}px;padding:${stage.preview ? '2px 6px' : '6px 12px'};border-radius:999px`;
    b.addEventListener('click', () => {
      const { origin, area } = measureTarget(b, stage.canvas);
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin,
          schedule: { bursts: [{ count: range(8, 14) }] },
          particleInit: {
            position: emitFrom(area),
            velocity: cone(90, 30, range(380, 620)),
            // Only a small wobble around z: a turned-over emoji would show its mirrored back.
            orientation: randomOrientation({ x: 0, y: 0, z: 1 }),
            angularVelocity: randomSpin(20, 90, { x: 0, y: 0, z: 1 }),
            size: range(22, 38),
            // A text shape: emoji keep their own colours (color only sets the opacity they fade with).
            color: '#ffffff',
            shape: { type: 'text', text: emoji },
            lifetime: range(1.6, 2.2),
          },
          behaviors: [gravity(700), drag(1.8), scale(0.12, 0), fade(0, 0.5)],
          lighting: null,
        }),
      );
    });
    return b;
  });

  let next = 0;
  stage.demo(700, () => stage.press(buttons[next++ % buttons.length]!));
  return stage.dispose;
};

export default mount;
