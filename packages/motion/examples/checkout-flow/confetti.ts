// Pooled confetti: a fixed set of pieces, thrown on arcs with staggered starts
import { CONFETTI_TONES } from './data.ts';
import { type Env } from './env.ts';
import { confettiSpec } from './logic.ts';

export interface Confetti {
  /** Throws every piece from a point (viewport pixels in the iframe). */
  burst(x: number, y: number): void;
  /** Hides every piece at once. */
  clear(): void;
}

export const PIECES = 34;

export function createConfetti(env: Env, layer: HTMLElement): Confetti {
  const { M, doc, live } = env;
  const pieces: HTMLElement[] = [];
  for (let i = 0; i < PIECES; i++) {
    const p = doc.createElement('i');
    layer.append(p);
    pieces.push(p);
  }
  // stagger() from the middle out: the centre pieces leave first, as if the burst opened.
  const wave = M.stagger(0.014, { from: 'center' });

  return {
    burst(x, y) {
      const width = Math.max(160, layer.clientWidth);
      pieces.forEach((p, i) => {
        const s = confettiSpec(i, PIECES, CONFETTI_TONES.length, Math.min(width, 520), Math.max(180, layer.clientHeight * 0.7));
        Object.assign(p.style, {
          left: x - s.w / 2 + 'px',
          top: y - s.h / 2 + 'px',
          width: s.w + 'px',
          height: s.h + 'px',
          background: CONFETTI_TONES[s.tone]!,
        });
        live.slot('confetti-' + i).animate(
          p,
          { x: [0, s.dx], y: [0, s.dy], rotate: [0, s.rot], opacity: [1, 1, 0] },
          {
            duration: 1.5 + (s.w % 3) * 0.2,
            delay: wave(i, PIECES),
            ease: 'easeOut',
            path: M.arc({ strength: s.strength, direction: s.direction }),
            opacity: { times: [0, 0.7, 1], ease: 'linear' },
          },
        );
      });
    },
    clear() {
      pieces.forEach((p, i) => live.slot('confetti-' + i).animate(p, { opacity: 0 }, { duration: 0 }));
    },
  };
}
