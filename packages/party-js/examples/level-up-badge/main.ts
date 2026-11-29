// Level-up badge: sparkles that follow a sliding badge through a live origin
import { confetti, createEffect, emitFrom, fade, measureTarget, pick, randomSpin, range, scale, twinkle } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400, hint: 'The badge slides in, the glitter rides along, confetti lands with it.' });
  const badge = document.createElement('div');
  badge.textContent = '★ Level 12';
  badge.style.cssText = `padding:${stage.preview ? '8px 14px' : '14px 26px'};border-radius:12px;font-weight:700;
    font-size:${stage.preview ? 15 : 22}px;color:#2a1800;background:linear-gradient(#ffe27a,#f0a92a);box-shadow:0 6px 24px rgb(240 169 42 / 0.35)`;
  stage.scene.append(badge);
  const away = stage.width / 2 + 160; // px left of centre where the badge starts

  async function show(): Promise<void> {
    // The glitter's origin is a function, read every frame: wherever the badge is, the effect is.
    const glitter = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: () => measureTarget(badge, stage.canvas).origin,
        schedule: { loops: Infinity, rate: 40 },
        particleInit: {
          position: emitFrom(() => measureTarget(badge, stage.canvas).area),
          angularVelocity: randomSpin(40, 120, { x: 0, y: 0, z: 1 }),
          size: range(6, 14),
          color: pick(['#fff6c8', '#ffd75e', '#ffffff']),
          shape: { type: 'star', points: 4, innerRadius: 0.25 },
          lifetime: range(0.5, 1),
        },
        behaviors: [scale(0.1, 0.3), twinkle({ glints: 3 }), fade(0, 0.2)],
        lighting: null,
      }),
    );
    await badge.animate(
      [{ transform: `translateX(${-away}px) rotate(-8deg)` }, { transform: 'translateX(0) rotate(0deg)' }],
      { duration: 900, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'both' },
    ).finished;
    if (stage.disposed) return;
    stage.own(confetti(badge, { canvas: stage.canvas, count: 40, spread: 70 }));
    await stage.wait(1400);
    // end(): no new glitter, the stars in the air finish their lives.
    glitter.end();
    await stage.wait(stage.preview ? 1200 : 2000);
    await badge.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'both' }).finished;
  }

  stage.repeat(show, 600);
  return stage.dispose;
};

export default mount;
