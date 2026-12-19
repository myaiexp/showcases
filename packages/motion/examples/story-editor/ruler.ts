// The ruler: label chips, a draggable playhead, play and pause, speed
import { drag, motionValue, styleEffect, type scopeMotion } from 'motion';
import type { Live } from '../../shared/live.ts';
import { clamp, fmtTime, SPEEDS, slideSeconds, timeToX, xToTime } from './logic.ts';
import { KIND_NAMES, type Slide } from './slides.ts';
import type { Story } from './story.ts';

const SHIFT = { type: 'spring', visualDuration: 0.4, bounce: 0.12 } as const;
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="se-i-play" d="M8 5.5v13l11-6.5z"/><path class="se-i-pause" d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>';

export interface Ruler {
  /** Brings the chips in line with the story: leavers go, newcomers come in, the rest glide. */
  render(): void;
  setTime(t: number): void;
  setNow(id: string): void;
  /** Pulses the chip of a slide the playhead just crossed into. */
  pulse(id: string): void;
  measure(): void;
  destroy(): void;
}

interface Deps {
  parent: HTMLElement;
  story: Story;
  live: Live;
  scope: ReturnType<typeof scopeMotion>;
  signal: AbortSignal;
  preview: boolean;
}

export function createRuler({ parent, story, live, scope, signal, preview }: Deps): Ruler {
  const el = document.createElement('section');
  el.className = 'se-ruler';
  el.setAttribute('aria-label', 'Timeline');
  el.innerHTML = `<div class="se-transport">
      ${preview ? '' : `<button class="se-play" type="button" aria-label="Play">${PLAY}</button>`}
      <output class="se-time" aria-live="off"></output>
      ${preview ? '' : `<span class="se-speeds" role="group" aria-label="Speed">${SPEEDS.map((s) => `<button type="button" data-speed="${s}" aria-pressed="${s === 1}">${s}\u00d7</button>`).join('')}</span>`}
    </div>
    <div class="se-track"><div class="se-chips"></div>
      <div class="se-head"${preview ? ' aria-hidden="true"' : ' tabindex="0" role="slider" aria-label="Playhead" aria-valuemin="0"'}><i></i></div></div>`;
  parent.append(el);
  const q = <T extends HTMLElement>(s: string): T => el.querySelector<T>(s)!;
  const [track, chipsEl, head, readout] = [q('.se-track'), q('.se-chips'), q('.se-head'), q<HTMLOutputElement>('.se-time')];
  const playBtn = el.querySelector<HTMLButtonElement>('.se-play');

  // px: the playhead's x, written by playback and by the drag alike.
  const px = motionValue(0);
  const radius = motionValue(8);
  const fx = styleEffect(head, { x: px });
  live.onDispose(() => {
    fx();
    px.destroy();
    radius.destroy();
  });

  let span = 1;
  let lastTime = 0;
  let scrubbing = false;
  let readText = '';
  const total = (): number => story.total();

  const setTime = (t: number): void => {
    lastTime = t;
    if (!scrubbing) px.set(timeToX(t, total(), span));
    const text = `${fmtTime(t)} / ${fmtTime(total())}`;
    if (text !== readText) {
      readText = text;
      readout.textContent = text;
      head.setAttribute('aria-valuenow', t.toFixed(1));
      head.setAttribute('aria-valuemax', total().toFixed(1));
    }
  };

  const chips = new Map<string, HTMLElement>();
  const chipFor = (s: Slide): HTMLElement => {
    let c = chips.get(s.id);
    if (!c) {
      c = document.createElement(preview ? 'span' : 'button');
      if (!preview) (c as HTMLButtonElement).type = 'button';
      c.className = 'se-chip';
      c.dataset.id = s.id;
      c.setAttribute('data-layout', '');
      c.innerHTML = '<i class="se-dot"></i><b class="se-n" data-layout></b><span class="se-cn" data-layout></span>';
      // Corners are a motion value so the chips' layout animation does not squash them.
      live.onDispose(styleEffect(c, { borderRadius: radius }));
      if (!preview) c.addEventListener('click', () => story.playTo(s.id), { signal });
      chips.set(s.id, c);
    }
    return c;
  };

  const sync = (): void => {
    const slides = story.slides();
    const keep = new Set(slides.map((s) => s.id));
    for (const [id, c] of chips) if (!keep.has(id) && c.parentNode) c.remove();
    slides.forEach((s, i) => {
      const c = chipFor(s);
      c.style.flexGrow = String(slideSeconds(s));
      c.dataset.transition = s.transition;
      c.querySelector('.se-n')!.textContent = String(i + 1);
      c.querySelector('.se-cn')!.textContent = KIND_NAMES[s.kind];
      if (!preview) c.setAttribute('aria-label', `Play to slide ${i + 1}, ${KIND_NAMES[s.kind]}`);
      if (chipsEl.children[i] !== c) chipsEl.insertBefore(c, chipsEl.children[i] ?? null);
    });
  };
  sync();

  const measure = (): void => {
    span = Math.max(1, track.clientWidth - head.offsetWidth);
    setTime(lastTime);
  };

  // The head is dragged along the track: its x is the time. Pausing while it is held is the ruler's job,
  // resuming after is the story's (it remembers whether it was playing).
  let stopDrag: VoidFunction | undefined;
  if (!preview) {
    stopDrag = scope.run(() =>
      drag(head, {
        axis: 'x',
        x: px,
        momentum: false,
        constraints: track,
        elastic: 0,
        onStart: () => {
          scrubbing = true;
          px.stop();
          story.scrubStart();
        },
        onMove: () => {
          const t = xToTime(clamp(px.get(), 0, span), total(), span);
          story.scrubTo(t);
          setTime(t);
        },
        onEnd: () => {
          scrubbing = false;
          story.scrubEnd();
        },
      }),
    );
    head.addEventListener(
      'keydown',
      (e) => {
        const step = e.key === 'ArrowRight' ? 0.5 : e.key === 'ArrowLeft' ? -0.5 : 0;
        if (!step) return;
        e.stopPropagation();
        e.preventDefault();
        story.scrubStart();
        story.scrubTo(clamp(lastTime + step, 0, total()));
        setTime(clamp(lastTime + step, 0, total()));
      },
      { signal },
    );
    playBtn!.addEventListener('click', () => {
      story.toggle();
      refresh();
    }, { signal });
    el.querySelector('.se-speeds')!.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-speed]');
      if (!b) return;
      story.setSpeed(Number(b.dataset.speed));
      el.querySelectorAll('[data-speed]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }, { signal });
  }

  // Playing state is the timeline's own (a playTo pauses it by itself), so look at it a few times a second.
  function refresh(): void {
    if (!playBtn) return;
    const on = story.isPlaying();
    if (playBtn.dataset.on !== String(on)) {
      playBtn.dataset.on = String(on);
      playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
    }
  }
  if (!preview) live.every(0.2, refresh);

  return {
    render() {
      live.slot('ruler:flow').layout(chipsEl, sync, SHIFT);
      measure();
    },
    setTime,
    setNow(id) {
      for (const [cid, c] of chips) {
        if (cid === id) c.dataset.now = '';
        else delete c.dataset.now;
      }
    },
    pulse(id) {
      const dot = chips.get(id)?.querySelector('.se-dot');
      if (dot) live.slot(`chip-${id}:pulse`).animate(dot, { scale: [1, 2.2, 1] }, { duration: 0.5, ease: 'easeOut' });
    },
    measure,
    destroy() {
      stopDrag?.();
    },
  };
}
