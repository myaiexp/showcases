// Weather app: a small forecast whose columns rise in with stagger, under a slowly turning sun
import { stagger } from 'motion';
import type { AppEnv, AppView } from './app.ts';

const HOURS = [
  { at: 'Now', t: 17 },
  { at: '15', t: 19 },
  { at: '17', t: 21 },
  { at: '19', t: 18 },
  { at: '21', t: 14 },
];

export function createWeather({ live }: AppEnv): AppView {
  const lo = Math.min(...HOURS.map((h) => h.t));
  const hi = Math.max(...HOURS.map((h) => h.t));
  const el = document.createElement('div');
  el.className = 'ww';
  el.innerHTML = `
    <svg class="ww-sun" viewBox="0 0 48 48" aria-hidden="true">
      <g class="rays"><path d="M24 3v6M24 39v6M3 24h6M39 24h6M9.200 9.200l4.200 4.200M34.600 34.600l4.200 4.200M9.200 38.800l4.200-4.200M34.600 13.400l4.200-4.200"/></g>
      <circle cx="24" cy="24" r="9"/>
    </svg>
    <p class="ww-temp">17°</p>
    <p class="ww-sky">Clear, light breeze</p>
    <ol class="ww-hours">${HOURS.map((h) => {
      const share = 0.3 + (0.7 * (h.t - lo)) / (hi - lo);
      return `<li><span class="bar" style="--s:${share.toFixed(2)}"></span><b>${h.t}°</b><i>${h.at}</i></li>`;
    }).join('')}</ol>`;
  const cols = [...el.querySelectorAll<HTMLElement>('.ww-hours li')];
  const bars = [...el.querySelectorAll<HTMLElement>('.bar')];
  const rays = el.querySelector<SVGElement>('.rays')!;
  const head = [...el.querySelectorAll<HTMLElement>('.ww-temp, .ww-sky')];

  return {
    el,
    enter() {
      live.slot('weather:head').animate(head, { opacity: [0, 1], y: [10, 0] }, { duration: 0.4, delay: stagger(0.08) });
      live.slot('weather:cols').animate(cols, { opacity: [0, 1], y: [22, 0] }, { type: 'spring', bounce: 0.3, visualDuration: 0.55, delay: stagger(0.08, { startDelay: 0.15 }) });
      live.slot('weather:bars').animate(bars, { scaleY: [0, 1] }, { type: 'spring', bounce: 0.25, visualDuration: 0.7, delay: stagger(0.08, { startDelay: 0.25 }) });
      live.slot('weather:sun').animate(rays, { rotate: [0, 360] }, { duration: 24, ease: 'linear', repeat: Infinity });
    },
    leave() {
      // Replacing the loop with a still frame leaves the slot holding a finished animation.
      live.slot('weather:sun').animate(rays, { rotate: 0 }, { duration: 0.2 });
    },
  };
}
