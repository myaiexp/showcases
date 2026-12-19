// Activity app: three rings that fill by svgEffect pathLength springs, staggered, with counters
import { motionValue, stagger, svgEffect } from 'motion';
import type { AppEnv, AppView } from './app.ts';

const RINGS = [
  { name: 'Move', unit: 'kcal', goal: 600, done: 0.74, r: 86, color: '#ff4f6d' },
  { name: 'Exercise', unit: 'min', goal: 30, done: 0.83, r: 66, color: '#9dff4f' },
  { name: 'Stand', unit: 'hr', goal: 12, done: 0.67, r: 46, color: '#3fe0ff' },
];

export function createActivity({ live }: AppEnv): AppView {
  const el = document.createElement('div');
  el.className = 'wa';
  el.innerHTML = `
    <svg class="wa-rings" viewBox="0 0 200 200" aria-hidden="true">
      ${RINGS.map((g) => `<circle class="track" cx="100" cy="100" r="${g.r}" stroke="${g.color}"/><circle class="arc" cx="100" cy="100" r="${g.r}" stroke="${g.color}"/>`).join('')}
    </svg>
    <ul class="wa-read">${RINGS.map((g) => `<li style="color:${g.color}"><b>0</b> ${g.unit}</li>`).join('')}</ul>`;
  const arcs = [...el.querySelectorAll<SVGCircleElement>('.arc')];
  const numbers = [...el.querySelectorAll<HTMLElement>('.wa-read b')];
  const fill = RINGS.map(() => motionValue(0.0001));
  const delays = stagger(0.16);

  fill.forEach((mv, i) => {
    live.onDispose(svgEffect(arcs[i]!, { pathLength: mv }));
    mv.on('change', (v) => {
      numbers[i]!.textContent = String(Math.round(Math.max(0, v - 0.0001) * RINGS[i]!.goal));
    });
    live.onDispose(() => mv.destroy());
  });

  return {
    el,
    enter() {
      fill.forEach((mv, i) => {
        mv.jump(0.0001);
        // One slot per ring: replaying the intro stops the previous run on that ring.
        live.slot(`activity:ring-${i}`).animate(mv, RINGS[i]!.done, { type: 'spring', bounce: 0.12, visualDuration: 1.1, delay: delays(i, RINGS.length) });
      });
    },
    leave() {
      fill.forEach((mv, i) => live.slot(`activity:ring-${i}`).animate(mv, 0.0001, { duration: 0.2, ease: 'easeIn' }));
    },
  };
}
