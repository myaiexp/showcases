// Timer app: a dial you set by dragging round it, then counts down; the arc is an svgEffect pathLength
import { attrEffect, motionValue, press, svgEffect, transformValue } from 'motion';
import type { AppEnv, AppView } from './app.ts';
import { angleAround, clock, minutesFromAngle } from './hex.ts';

const R = 82;
const FULL = 3600; // the dial's whole circle, in seconds

export function createTimer({ live, scope, preview, signal }: AppEnv): AppView {
  const el = document.createElement('div');
  el.className = 'wt';
  el.innerHTML = `
    <div class="wt-dial">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle class="track" cx="100" cy="100" r="${R}"/>
        <circle class="arc" cx="100" cy="100" r="${R}"/>
        <circle class="knob" r="9"/>
      </svg>
      <div class="wt-centre"><output class="wt-read">0:00</output>${preview ? '' : '<button class="wt-go" type="button">Start</button>'}</div>
    </div>`;
  const dial = el.querySelector<HTMLElement>('.wt-dial')!;
  const arc = el.querySelector<SVGCircleElement>('.arc')!;
  const knob = el.querySelector<SVGCircleElement>('.knob')!;
  const read = el.querySelector<HTMLElement>('.wt-read')!;
  const go = el.querySelector<HTMLButtonElement>('.wt-go');

  const remaining = motionValue(0);
  const share = transformValue(() => Math.max(0.0001, remaining.get() / FULL));
  const kx = transformValue(() => 100 + Math.sin(share.get() * Math.PI * 2) * R);
  const ky = transformValue(() => 100 - Math.cos(share.get() * Math.PI * 2) * R);
  live.onDispose(svgEffect(arc, { pathLength: share }));
  live.onDispose(attrEffect(knob, { cx: kx, cy: ky }));
  live.onDispose(remaining.on('change', (v) => (read.textContent = clock(v))));
  for (const mv of [remaining, share, kx, ky]) live.onDispose(() => mv.destroy());

  let running: { stop(): void } | undefined;
  const setLabel = (text: string): void => {
    if (go) go.textContent = text;
  };

  const pause = (): void => {
    running?.stop();
    running = undefined;
    setLabel('Start');
  };

  /** Sets the dial to `minutes`, easing there. */
  const setMinutes = (minutes: number): void => {
    pause();
    live.slot('timer:remaining').animate(remaining, minutes * 60, { type: 'spring', bounce: 0, visualDuration: 0.25 });
  };

  /** Counts down at `rate` seconds per real second. */
  const start = (rate = 1): void => {
    if (remaining.get() < 1) return;
    running = live.slot('timer:remaining').animate(remaining, 0, {
      duration: remaining.get() / rate,
      ease: 'linear',
      onComplete: () => {
        running = undefined;
        setLabel('Start');
        live.slot('timer:done').animate(dial, { scale: [1, 1.07, 1] }, { type: 'spring', bounce: 0.5, visualDuration: 0.5 });
      },
    });
    setLabel('Pause');
  };

  if (!preview) {
    // Plain pointer events on the dial itself: Motion's drag moves elements, and this one only reads an angle.
    const aim = (e: PointerEvent): void => {
      const box = dial.getBoundingClientRect();
      setMinutes(minutesFromAngle(angleAround(box.left + box.width / 2, box.top + box.height / 2, e.clientX, e.clientY)));
    };
    let down = false;
    dial.addEventListener('pointerdown', (e) => {
      if ((e.target as Element).closest('.wt-go')) return;
      down = true;
      dial.setPointerCapture(e.pointerId);
      aim(e);
    }, { signal });
    dial.addEventListener('pointermove', (e) => down && aim(e), { signal });
    const up = (): void => void (down = false);
    dial.addEventListener('pointerup', up, { signal });
    dial.addEventListener('pointercancel', up, { signal });
    if (go) scope.run(() => press(go, () => () => (running ? pause() : start())));
  }

  return {
    el,
    enter() {
      pause();
      remaining.jump(0);
      live.slot('timer:remaining').animate(remaining, 5 * 60, { type: 'spring', bounce: 0.2, visualDuration: 0.9 });
    },
    leave() {
      pause();
    },
    demo() {
      pause();
      live.slot('timer:remaining').animate(remaining, 12 * 60, { type: 'spring', bounce: 0.15, visualDuration: 0.9 });
      live.after(1.2, () => start(120));
    },
  };
}
