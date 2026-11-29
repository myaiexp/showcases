// Custom effects: a function origin makes an effect follow a moving element
import { createEffect, cone, fade, gravity, measureTarget, range, scale, twinkle } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The origin is read every frame, so particles already in the air move with the badge: no trail.' });
  const badge = document.createElement('div');
  badge.textContent = 'NEW';
  badge.style.cssText = `padding:6px 14px;border-radius:99px;background:#fbbf24;color:#1f1300;font-weight:700;font-size:13px`;
  stage.scene.append(badge);
  const reach = stage.width * 0.28;
  const slide = badge.animate(
    [{ transform: `translateX(${-reach}px)` }, { transform: `translateX(${reach}px)` }],
    { duration: 2400, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
  );
  stage.onDispose(() => slide.cancel());

  stage.after(300, () => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        // a function is a live value: measured again on every frame
        origin: () => measureTarget(badge, stage.canvas).origin,
        schedule: { rate: 25, loops: Infinity },
        particleInit: {
          velocity: cone(90, 180, range(20, 60)),
          size: range(8, 16),
          color: '#fde68a',
          shape: { type: 'star', points: 4, innerRadius: 0.25 },
          lifetime: range(0.8, 1.4),
        },
        behaviors: [gravity(40), scale(0.05, 0.25), fade(0, 0.3), twinkle()],
        lighting: null,
      }),
    );
  });
  return stage.dispose;
};

export default mount;
