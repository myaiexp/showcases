// Paper Toss HUD: score, streak, best and wind readouts that count up through tweens, plus the controls
import { gsap } from 'gsap';
import type { Live } from '../../shared/live.ts';

export type Stat = 'score' | 'streak' | 'best';

export interface Hud {
  root: HTMLElement;
  count(stat: Stat, to: number): void;
  setWind(w: number): void;
  flash(stat: Stat): void;
  hint(text: string): void;
  hideHint(): void;
  toast(text: string, tone: 'in' | 'rim' | 'miss'): void;
  buttons: { throw: HTMLButtonElement | null; reset: HTMLButtonElement | null };
}

const el = (tag: string, cls: string, text = '', parent?: Element): HTMLElement => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  parent?.append(e);
  return e;
};

export function buildHud(stage: HTMLElement, live: Live, full: boolean): Hud {
  const root = el('div', 'hud', '', stage);
  const vals = {} as Record<Stat, HTMLElement>;
  const shown: Record<Stat, { n: number }> = { score: { n: 0 }, streak: { n: 0 }, best: { n: 0 } };
  const runs: Partial<Record<Stat, gsap.core.Tween>> = {};
  for (const [k, label] of [['score', 'Score'], ['streak', 'Streak'], ['best', 'Best']] as const) {
    const cell = el('div', `stat s-${k}`, '', root);
    el('span', 'lab', label, cell);
    vals[k] = el('b', 'val', '0', cell);
  }

  const wind = el('div', 'stat s-wind', '', root);
  el('span', 'lab', 'Wind', wind);
  const row = el('div', 'wind-row', '', wind);
  row.innerHTML =
    '<svg class="wind-arrow" viewBox="0 0 40 16" aria-hidden="true"><path d="M2 8H32M24 2L33 8L24 14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const arrow = row.firstElementChild as SVGElement;
  const windVal = el('b', 'val wind-val', '0.0', row);
  const pips = el('div', 'pips', '', wind);
  const pipEls = Array.from({ length: 5 }, () => el('i', 'pip', '', pips));

  const hintEl = el('div', 'hint', '', stage);
  const toastEl = el('div', 'toast', '', stage);
  let toastRun: gsap.core.Timeline | null = null;
  const buttons: Hud['buttons'] = { throw: null, reset: null };
  if (full) {
    const bar = el('div', 'bar', '', stage);
    buttons.reset = el('button', 'pt-btn', 'Reset', bar) as HTMLButtonElement;
    buttons.throw = el('button', 'pt-btn go', 'Throw', bar) as HTMLButtonElement;
    buttons.throw.append(el('kbd', '', 'Space'));
    for (const b of [buttons.reset, buttons.throw]) b.type = 'button';
  }

  return {
    root,
    buttons,
    count(stat, to) {
      runs[stat]?.kill();
      const s = shown[stat];
      // One handle per stat: the new count replaces the old, and live keeps it for cleanup
      runs[stat] = live.add(
        gsap.to(s, {
          n: to,
          duration: Math.min(0.9, 0.25 + Math.abs(to - s.n) * 0.03),
          ease: 'power2.out',
          snap: { n: 1 },
          onUpdate: () => {
            vals[stat].textContent = String(s.n);
          },
        }),
      );
    },
    flash(stat) {
      live.add(gsap.fromTo(vals[stat], { scale: 1.35 }, { scale: 1, duration: 0.5, ease: 'back.out(2)', overwrite: 'auto' }));
    },
    setWind(w) {
      const a = Math.abs(w);
      windVal.textContent = a < 0.05 ? 'calm' : a.toFixed(1);
      arrow.style.opacity = a < 0.05 ? '0.25' : '1';
      live.add(gsap.to(arrow, { scaleX: w < 0 ? -1 : 1, duration: 0.4, ease: 'back.out(2)', overwrite: 'auto' }));
      const lit = a < 0.05 ? 0 : Math.max(1, Math.round((a / 1.3) * 5));
      pipEls.forEach((p, i) => p.classList.toggle('on', i < lit));
    },
    hint(text) {
      hintEl.textContent = text;
      live.add(gsap.to(hintEl, { opacity: 1, duration: 0.5, overwrite: 'auto' }));
    },
    toast(text, tone) {
      toastRun?.kill();
      toastEl.textContent = text;
      toastEl.dataset.tone = tone;
      toastRun = live.add(
        gsap
          .timeline()
          .fromTo(toastEl, { opacity: 0, y: 14, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(2.4)' })
          .to(toastEl, { opacity: 0, y: -10, duration: 0.4, ease: 'power1.in' }, '+=0.8'),
      );
    },
    hideHint() {
      live.add(gsap.to(hintEl, { opacity: 0, duration: 0.5, overwrite: 'auto' }));
    },
  };
}
