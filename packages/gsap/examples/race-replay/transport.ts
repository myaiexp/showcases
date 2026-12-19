// Race Replay: the transport bar: play/pause, speed, a Draggable scrubber on the master's progress, and label chips
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import type { Live } from '../../shared/live.ts';
import type { RaceLabel } from './data.ts';

gsap.registerPlugin(Draggable);

export const SPEEDS = [30, 100, 300, 900] as const;
export const DEFAULT_SPEED = 1;

export interface Transport {
  el: HTMLElement;
  /** Moves the knob and fill to the master's progress (skipped while it is being dragged). */
  sync(): void;
  setPlaying(on: boolean): void;
  toggle(): void;
  /** Jumps to the previous or next label (the start and the end count as the ends). */
  step(dir: 1 | -1): void;
  /** The master ran out. */
  ended(): void;
  /** Re-reads the track's width after a resize. */
  layout(): void;
}

interface Opts {
  master: gsap.core.Timeline;
  labels: RaceLabel[];
  live: Live;
  ctx: gsap.Context;
}

const ICONS = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>',
  replay: '<svg viewBox="0 0 24 24"><path d="M12 5V2L7.5 6.2 12 10.5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>',
};

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement, text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  parent.append(e);
  return e;
};

export function createTransport({ master, labels, live, ctx }: Opts): Transport {
  const el = document.createElement('div');
  el.className = 'tp';
  const play = make('button', 'play', el);
  play.type = 'button';
  const scrub = make('div', 'scrub', el);
  make('div', 'bar', scrub);
  const fill = make('div', 'fill', scrub);
  const dur = master.duration();
  for (const l of labels) make('i', 'notch', scrub).style.setProperty('--f', String(l.time / dur));
  const knob = make('div', 'knob', scrub);
  knob.setAttribute('role', 'slider');
  knob.tabIndex = 0;
  knob.setAttribute('aria-valuemin', '0');
  knob.setAttribute('aria-valuemax', '100');
  knob.setAttribute('aria-label', 'Race position');

  const aux = make('div', 'aux', el);
  const chips = make('div', 'chips', aux);
  const jumpers = labels.map((l) => {
    const b = make('button', 'chip', chips, l.name === 'Finish' ? 'Finish' : l.name.replace('K', ' km'));
    b.type = 'button';
    return b;
  });
  const speeds = make('div', 'speeds', aux);
  const speedBtns = SPEEDS.map((v) => {
    const b = make('button', 'spd', speeds, `×${v}`);
    b.type = 'button';
    return b;
  });

  let playing = !master.paused();
  let jump: gsap.core.Tween | null = null;
  let dragging = false;
  let wasPlaying = false;
  let drag: Draggable | null = null;
  const setKnob = gsap.quickSetter(knob, 'x', 'px');
  const maxX = (): number => Math.max(1, scrub.clientWidth - knob.offsetWidth);

  const paint = (): void => {
    const ended = master.progress() >= 1 && !playing;
    play.innerHTML = playing ? ICONS.pause : ended ? ICONS.replay : ICONS.play;
    play.setAttribute('aria-label', playing ? 'Pause' : ended ? 'Replay the race' : 'Play');
  };

  const setPlaying = (on: boolean): void => {
    jump?.kill();
    playing = on;
    if (on && master.progress() >= 1) master.restart();
    else master.paused(!on);
    paint();
  };

  const jumpTo = (time: number): void => {
    jump?.kill();
    const resume = playing;
    jump = live.add(
      master.tweenTo(time, {
        duration: 1.1,
        ease: 'power2.inOut',
        onComplete: () => {
          if (resume && master.progress() < 1) master.play();
        },
      }),
    );
  };

  const setSpeed = (i: number, instant = false): void => {
    speedBtns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    if (instant) master.timeScale(SPEEDS[i]!);
    else live.add(gsap.to(master, { timeScale: SPEEDS[i]!, duration: 0.6, ease: 'power2.out', overwrite: 'auto' }));
  };
  const toggle = (): void => setPlaying(master.progress() >= 1 ? true : !playing);

  play.addEventListener('click', toggle);
  jumpers.forEach((b, i) => b.addEventListener('click', () => jumpTo(labels[i]!.time)));
  speedBtns.forEach((b, i) => b.addEventListener('click', () => setSpeed(i)));
  setSpeed(DEFAULT_SPEED, true);
  paint();

  const sync = (): void => {
    if (dragging) return;
    const p = master.progress();
    setKnob(p * maxX());
    fill.style.transform = `scaleX(${p})`;
    knob.setAttribute('aria-valuenow', String(Math.round(p * 100)));
  };

  ctx.add(() => {
    drag = Draggable.create(knob, {
      type: 'x',
      bounds: scrub,
      onPressInit() {
        this.update();
      },
      onPress() {
        jump?.kill();
        dragging = true;
        wasPlaying = playing;
        master.pause();
      },
      onDrag() {
        const x = this.x;
        ctx.ignore(() => master.progress(x / maxX()));
        fill.style.transform = `scaleX(${master.progress()})`;
      },
      onRelease() {
        dragging = false;
        if (wasPlaying && master.progress() < 1) master.play();
        if (master.progress() >= 1) playing = false;
        paint();
      },
    })[0]!;
  });

  // Arrow keys on the knob nudge the race by 1%; they don't reach the piece's label-jump keys
  knob.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 0.01 : e.key === 'ArrowLeft' ? -0.01 : 0;
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    jump?.kill();
    master.progress(Math.min(1, Math.max(0, master.progress() + d)));
  });

  // A press on the bare track lands the knob under the finger and carries on as a drag
  scrub.addEventListener('pointerdown', (e) => {
    if (e.target === knob || !drag) return;
    const r = scrub.getBoundingClientRect();
    const x = Math.min(maxX(), Math.max(0, e.clientX - r.left - knob.offsetWidth / 2));
    setKnob(x);
    drag.update();
    drag.startDrag(e);
    ctx.ignore(() => master.progress(x / maxX()));
  });

  return {
    el,
    sync,
    setPlaying,
    toggle,
    step(dir) {
      const t = master.time();
      const times = [0, ...labels.map((l) => l.time), master.duration()];
      const target = dir > 0 ? times.find((x) => x > t + 2) : [...times].reverse().find((x) => x < t - 4);
      jumpTo(target ?? (dir > 0 ? master.duration() : 0));
    },
    ended() {
      playing = false;
      paint();
    },
    layout() {
      drag?.applyBounds(scrub);
      sync();
    },
  };
}
