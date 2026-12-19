// Kanban Board: a fixed pool of confetti pieces, reused by every Physics2D burst
import { gsap } from 'gsap';
import { Physics2DPlugin } from 'gsap/Physics2DPlugin';
import type { Live } from '../../shared/live.ts';

gsap.registerPlugin(Physics2DPlugin);

const COLORS = ['#ff7a59', '#ffd166', '#4ade80', '#6ec1ff', '#c792ff'];
const POOL = 16;

export interface Confetti {
  /** Throws every piece up from (x, y), in the layer's own pixels. */
  burst(x: number, y: number): void;
  destroy(): void;
}

export function createConfetti(layer: HTMLElement, live: Live): Confetti {
  const pieces: HTMLElement[] = [];
  for (let i = 0; i < POOL; i++) {
    const p = document.createElement('i');
    p.className = 'kb-bit';
    p.style.background = COLORS[i % COLORS.length]!;
    gsap.set(p, { opacity: 0 });
    pieces.push(p);
  }
  layer.append(...pieces);

  return {
    burst(x, y) {
      pieces.forEach((p, i) => {
        // The same sixteen nodes every time: kill what a previous burst left on them
        gsap.killTweensOf(p);
        gsap.set(p, { x, y, opacity: 1, scale: gsap.utils.random(0.7, 1.3), rotation: gsap.utils.random(0, 180) });
        live.add(
          gsap.to(p, {
            duration: gsap.utils.random(0.8, 1.2),
            physics2D: {
              velocity: gsap.utils.random(160, 360),
              angle: -90 + (i / POOL - 0.5) * 140 + gsap.utils.random(-10, 10),
              gravity: 620,
              friction: 0.03,
            },
            rotation: `+=${gsap.utils.random(-420, 420)}`,
            opacity: 0,
            ease: 'power1.in',
          }),
        );
      });
    },
    destroy() {
      for (const p of pieces) {
        gsap.killTweensOf(p);
        p.remove();
      }
    },
  };
}
