// Morph Clock: clock, stopwatch and timer with morphing MorphSVG numerals
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { createDial, type Dial } from './dial.ts';
import { createLaps, type Laps } from './laps.ts';
import { createModes } from './modes.ts';
import { createNumerals } from './numerals.ts';
import { createRing } from './ring.ts';
import { buildShell, type Mode } from './shell.ts';
import { MAX_MINUTES, MIN_MINUTES, createStopwatch, createTimer, digitsOf } from './watch.ts';
import './style.css';
import './dial.css';
import './laps.css';
import './bar.css';

gsap.registerPlugin(Flip);

let seq = 0;
const two = (n: number): number[] => [Math.floor(n / 10), n % 10];
const pad = (n: number): string => String(n).padStart(2, '0');

const mount: Mount = (el, { preview, signal }) => {
  const shell = buildShell(el, preview);
  if (preview) {
    shell.seg.remove();
    shell.bar.remove();
    shell.side.remove();
  }
  const live = createLive();
  const ctx = gsap.context(() => {}, el);
  const ring = createRing(shell.stage, live);
  const nums = createNumerals(shell.stage, live, String(seq++));
  shell.stage.append(shell.sub);
  nums.layout(preview ? 'dd:dd:dd' : 'dd:dd');

  const sw = createStopwatch();
  const timer = createTimer(5);
  let dial: Dial | null = null;
  let laps: Laps | null = null;
  let lastLap = 0;
  let doneCall: gsap.core.Tween | null = null;
  let subText = '';
  let dayText = '';
  let dayKey = -1;
  let stagger = 0;
  let mode: Mode = 'clock';

  const cancelDone = (): void => {
    doneCall?.kill();
    doneCall = null;
  };

  const syncControls = (): void => {
    if (preview) return;
    const t = timer.state;
    shell.go.textContent = mode === 'timer' ? (t === 'running' ? 'Pause' : t === 'paused' ? 'Resume' : 'Start') : sw.state === 'running' ? 'Stop' : 'Start';
    shell.lap.disabled = sw.state !== 'running';
    shell.reset.disabled = mode === 'timer' ? t === 'idle' : sw.state === 'idle';
    shell.minus.disabled = shell.plus.disabled = t === 'running' || t === 'paused';
    dial?.setEnabled(t === 'idle' || t === 'done');
  };

  const read = (now: number): { digits: number[]; p: number; text: string } => {
    if (mode === 'stopwatch') {
      const e = sw.elapsed(now);
      return { digits: digitsOf(e), p: (e % 60000) / 60000, text: `.${pad(Math.floor(e / 10) % 100)}` };
    }
    if (mode === 'timer') {
      const rem = timer.remaining(now);
      const t = timer.state;
      const text = t === 'done' ? "Time's up" : t === 'paused' ? 'Paused' : `of ${timer.minutes} min`;
      return { digits: digitsOf(rem, true), p: rem / (timer.minutes * 60000), text };
    }
    const d = new Date();
    if (d.getDate() !== dayKey) {
      dayKey = d.getDate();
      dayText = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    }
    const digits = [...two(d.getHours()), ...two(d.getMinutes())];
    if (preview) digits.push(...two(d.getSeconds()));
    return { digits, p: (d.getSeconds() + d.getMilliseconds() / 1000) / 60, text: dayText };
  };

  const onDone = (): void => {
    syncControls();
    dial?.show(0);
    if (mode === 'timer') {
      nums.bounce();
      ring.flash();
    }
    // A finished timer rests for a moment, then winds back to the time it was set to
    doneCall = live.add(
      gsap.delayedCall(3.2, () => {
        if (timer.state !== 'done') return;
        timer.reset();
        dial?.goTo(timer.minutes);
        syncControls();
      }),
    );
  };

  // One ticker callback drives every display; it creates no tweens, a digit that changes starts one morph
  const tick = (): void => {
    const now = performance.now();
    if (timer.poll(now)) onDone();
    const { digits, p, text } = read(now);
    nums.show(digits, stagger);
    stagger = 0;
    ring.set(p);
    if (text !== subText) {
      subText = text;
      shell.sub.textContent = text;
    }
    if (timer.state === 'running' || timer.state === 'paused') dial?.show(timer.remaining(now) / 10000);
  };

  const modes = preview
    ? null
    : (() => {
        dial = createDial({
          host: shell.side,
          live,
          ctx,
          minutes: timer.minutes,
          onMinutes: (m) => {
            cancelDone();
            timer.setMinutes(m);
            syncControls();
          },
        });
        laps = createLaps(shell.side, live);
        return createModes({
          shell,
          live,
          panels: [dial.root, laps.root],
          ring: ring.svg,
          onSettled: () => fit(),
          onLayout: (next) => {
            mode = next;
            stagger = 0.05;
            ring.fit(shell.stage.clientWidth, shell.stage.clientHeight);
            syncControls();
          },
        });
      })();

  const fit = (): void => {
    shell.face.classList.toggle('is-narrow', el.clientWidth < 560);
    if (modes?.flipping()) return;
    ring.fit(shell.stage.clientWidth, shell.stage.clientHeight);
    modes?.placePill(false);
  };
  const ro = new ResizeObserver(fit);
  ro.observe(el);
  fit();

  nums.snap(read(performance.now()).digits);
  // Long-lived: the colon's blink belongs to the context; it eases a CSS variable the colon cells read
  ctx.add(() => {
    gsap
      .timeline({ repeat: -1 })
      .to(shell.face, { '--mc-colon': 0.15, duration: 0.35, ease: 'power2.out' }, 0.5)
      .to(shell.face, { '--mc-colon': 1, duration: 0.12, ease: 'power1.in' }, 0.88);
  });
  gsap.ticker.add(tick);
  tick();

  if (!preview) {
    const on = (t: EventTarget, type: string, fn: (e: Event) => void): void => t.addEventListener(type, fn, { signal });
    const startStop = (): void => {
      const now = performance.now();
      if (mode === 'stopwatch') sw.toggle(now);
      else if (mode === 'timer') {
        cancelDone();
        timer.toggle(now);
      } else return;
      syncControls();
    };
    const lap = (): void => {
      if (mode !== 'stopwatch' || sw.state !== 'running') return;
      const total = sw.elapsed(performance.now());
      laps!.add(total - lastLap, total);
      lastLap = total;
    };
    const reset = (): void => {
      if (mode === 'stopwatch') {
        sw.reset();
        lastLap = 0;
        laps!.clear();
      } else if (mode === 'timer') {
        cancelDone();
        timer.reset();
        dial!.goTo(timer.minutes);
      }
      syncControls();
    };
    const adjust = (by: number): void => {
      if (mode !== 'timer' || timer.state === 'running' || timer.state === 'paused') return;
      cancelDone();
      timer.setMinutes(Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, timer.minutes + by)));
      dial!.goTo(timer.minutes);
      syncControls();
    };

    // The piece takes the keys while it has focus; a click or tap anywhere in it focuses it
    el.tabIndex = 0;
    el.style.outline = 'none';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', 'Morph clock: 1 clock, 2 stopwatch, 3 timer, space start or stop, L lap, R reset, up and down set the minutes');
    on(el, 'pointerdown', () => el.focus({ preventScroll: true }));
    on(shell.face, 'click', (e) => {
      const t = e.target as Element;
      const seg = t.closest<HTMLElement>('[data-mode]');
      if (seg) {
        const next = seg.dataset.mode as Mode;
        modes!.set(next);
      } else if (t.closest('.go')) startStop();
      else if (t.closest('.b-lap')) lap();
      else if (t.closest('.b-reset')) reset();
      else if (t.closest('.b-minus')) adjust(-1);
      else if (t.closest('.b-plus')) adjust(1);
    });
    on(el, 'keydown', (e) => {
      const k = e as KeyboardEvent;
      if (k.metaKey || k.ctrlKey || k.altKey) return;
      const onButton = k.target instanceof Element && !!k.target.closest('button');
      if (k.key === '1') modes!.set('clock');
      else if (k.key === '2') modes!.set('stopwatch');
      else if (k.key === '3') modes!.set('timer');
      else if (k.key === ' ') {
        if (onButton) return;
        startStop();
      } else if (k.key === 'l' || k.key === 'L') lap();
      else if (k.key === 'r' || k.key === 'R') reset();
      else if (k.key === 'ArrowUp') adjust(1);
      else if (k.key === 'ArrowDown') adjust(-1);
      else return;
      k.preventDefault();
    });
    syncControls();
  }

  return () => {
    gsap.ticker.remove(tick);
    cancelDone();
    live.kill();
    ctx.revert();
    Flip.killFlipsOf([shell.stage, shell.bar, ...(dial && laps ? [dial.root, laps.root] : [])]);
    ro.disconnect();
    el.removeAttribute('tabindex');
    el.removeAttribute('role');
    el.removeAttribute('aria-label');
    el.style.outline = '';
    shell.face.remove();
  };
};

export default mount;
