// Like button: heart pop, a pooled burst of sparks staggered around it, and a counter that rolls
import { animate, createTimeline, stagger, utils } from 'animejs';
import type { Ctx } from './channels.ts';
import { createRoller } from './roller.ts';

const CORAL = '#ff5a3c';
const CLEAR = 'rgba(255, 90, 60, 0)';

export interface Like {
  el: HTMLButtonElement;
  click(): void;
}

export function mountLike(root: HTMLElement, ctx: Ctx, signal: AbortSignal): Like {
  const el = root.querySelector<HTMLButtonElement>('.mi-like')!;
  const heart = el.querySelector<SVGElement>('.mi-heart')!;
  const heartPath = heart.querySelector<SVGPathElement>('path')!;
  const shock = el.querySelector<HTMLElement>('.mi-shock')!;
  const sparks = [...el.querySelectorAll<HTMLElement>('.mi-spark')];
  let count = 128;
  const roller = createRoller(el.querySelector<HTMLElement>('.mi-count')!, ctx, String(count));
  utils.set(sparks, { opacity: 0 });
  utils.set(shock, { opacity: 0 });

  const burst = (): void => {
    // Twelve pooled sparks fly out on alternating radii, each starting a few ms after the last.
    ctx.ch.play(
      el,
      createTimeline()
        .add(
          sparks,
          {
            x: (_el?: unknown, i = 0) => Math.cos((i / sparks.length) * Math.PI * 2 - Math.PI / 2) * (i % 2 ? 40 : 28),
            y: (_el?: unknown, i = 0) => Math.sin((i / sparks.length) * Math.PI * 2 - Math.PI / 2) * (i % 2 ? 40 : 28),
            scale: [{ from: 0.2, to: 1.1, duration: 140 }, { to: 0, duration: 420 }],
            opacity: [{ from: 1, to: 1, duration: 200 }, { to: 0, duration: 360 }],
            delay: stagger(14),
            ease: 'outCubic',
            duration: 560,
          },
          0,
        )
        .add(shock, { scale: [0.3, 1.9], opacity: [0.55, 0], duration: 520, ease: 'outQuad' }, 0),
    );
  };

  const click = (): void => {
    const liked = el.getAttribute('aria-pressed') !== 'true';
    el.setAttribute('aria-pressed', String(liked));
    count += liked ? 1 : -1;
    roller.set(String(count), liked ? 1 : -1);
    ctx.ch.play(
      heart,
      animate(heart, liked
        ? {
            scale: [
              { to: 0.7, duration: 90, ease: 'outQuad' },
              { to: 1.3, duration: 180, ease: 'outQuad' },
              { to: 1, duration: 500, ease: 'outElastic(1, .45)' },
            ],
            rotate: [{ to: -12, duration: 120 }, { to: 8, duration: 160 }, { to: 0, duration: 380, ease: 'outBack' }],
          }
        : { scale: [{ to: 0.8, duration: 110 }, { to: 1, duration: 320, ease: 'outBack' }] }),
    );
    ctx.ch.play(heartPath, animate(heartPath, { fill: liked ? CORAL : CLEAR, duration: 240, ease: 'outQuad' }));
    if (liked) burst();
  };

  el.addEventListener('click', click, { signal });
  return { el, click };
}
