// The story: one timeline changed in place with add, move and remove
import type { Timeline } from 'motion';
import type { Live } from '../../shared/live.ts';
import {
  freeId,
  insertIndex,
  MAX_SLIDES,
  MIN_SLIDES,
  moveItem,
  POOL,
  settleLabel,
  shifted,
  slideStarts,
  totalSeconds,
  type Kind,
  type Transition,
} from './logic.ts';
import { buildRig, type Item, type Rig } from './segments.ts';
import { freshSlide, OPENING, renderSlide, type Slide } from './slides.ts';

export interface Story {
  slides(): readonly Slide[];
  starts(): number[];
  total(): number;
  elOf(id: string): HTMLElement | undefined;
  /** A new slide of `kind` right after `afterId` (or at the end); undefined when the story is full. */
  add(kind: Kind, afterId?: string): Slide | undefined;
  /** False when it is the last slide, which stays. */
  remove(id: string): boolean;
  move(from: number, to: number): void;
  setTransition(id: string, transition: Transition): void;
  time(): number;
  isPlaying(): boolean;
  play(): void;
  pause(): void;
  toggle(): void;
  restart(): void;
  playTo(id: string): void;
  speed(): number;
  setSpeed(speed: number): void;
  scrubStart(): void;
  scrubTo(t: number): void;
  scrubEnd(): void;
  /** The playhead moved to `t` seconds. */
  onTick(fn: (t: number) => void): void;
  /** The slides changed: added, removed, reordered or given another transition. */
  onEdit(fn: () => void): void;
  /** Playback crossed the start of slide `id`. */
  onCross(fn: (id: string) => void): void;
}

interface Deps {
  live: Live;
  /** Where the slides are drawn; they stack by order. */
  stage: HTMLElement;
}

export function createStory({ live, stage }: Deps): Story {
  const slot = live.slot('story');
  let slides: Slide[] = OPENING.map((s, i) => ({ ...s, id: POOL[i]!, lines: [...s.lines] }));
  const els = new Map<string, HTMLElement>();
  const rigs = new Map<string, Rig>();
  const ticks: ((t: number) => void)[] = [];
  const edits: (() => void)[] = [];
  const crosses: ((id: string) => void)[] = [];
  let made = 0;
  let rate = 1;
  let resume = false;

  const mark = (id: string) => (direction: 1 | -1): void => {
    if (direction === 1) crosses.forEach((f) => f(id));
  };
  const starts = (): number[] => slideStarts(slides);
  const total = (): number => totalSeconds(slides);

  const items: Item[] = [];
  const at = starts();
  for (const [i, s] of slides.entries()) {
    const el = renderSlide(s);
    stage.append(el);
    els.set(s.id, el);
    const rig = buildRig(s, el, at[i]!, mark(s.id));
    rigs.set(s.id, rig);
    items.push(rig.label, ...rig.parts.map((p) => p.item));
  }
  // A finished timeline leaves its slot; whatever starts it again (play, playTo, an edit past its end) puts it back.
  const track = (): void => slot.track(timeline);
  const restack = (): void => slides.forEach((s, i) => (els.get(s.id)!.style.zIndex = String(i + 1)));
  restack();

  // One timeline for the whole story. Its onUpdate drives the ruler; its calls pulse the label chips.
  const timeline: Timeline = slot.animate(items, {
    onUpdate: (t) => ticks.forEach((f) => f(t)),
    onComplete: () => ticks.forEach((f) => f(total())),
    onReverseComplete: () => ticks.forEach((f) => f(0)),
  });
  for (const rig of rigs.values()) timeline.call(rig.mark, rig.start);

  // The segments of every slide that starts at another time follow it: this is `move()` at work.
  const reflow = (): void => {
    const before = new Map([...rigs].map(([id, r]) => [id, r.start]));
    const at = starts();
    const next = new Map(slides.map((s, i) => [s.id, at[i]!]));
    for (const [id, start] of shifted(before, next)) {
      const rig = rigs.get(id)!;
      rig.start = start;
      timeline.move(rig.label, start);
      for (const p of rig.parts) timeline.move(p.item, start + p.offset);
      timeline.move(rig.mark, start);
    }
  };
  const attach = (rig: Rig): void => {
    timeline.add(rig.label);
    for (const p of rig.parts) timeline.add(p.item);
    timeline.call(rig.mark, rig.start);
  };
  const detach = (rig: Rig): void => {
    timeline.remove(rig.label);
    for (const p of rig.parts) timeline.remove(p.item);
    timeline.remove(rig.mark);
  };
  const edited = (): void => {
    restack();
    reflow();
    edits.forEach((f) => f());
    track();
  };
  const forward = (): void => {
    timeline.speed = rate;
  };
  const play = (): void => {
    if (timeline.time >= total() - 0.05) timeline.time = 0;
    forward();
    timeline.play();
    track();
  };

  return {
    slides: () => slides,
    starts,
    total,
    elOf: (id) => els.get(id),
    add(kind, afterId) {
      const id = freeId(slides.map((s) => s.id));
      if (!id || slides.length >= MAX_SLIDES) return undefined;
      const slide = freshSlide(kind, id, made++);
      const index = insertIndex(slides.map((s) => s.id), afterId);
      slides = [...slides.slice(0, index), slide, ...slides.slice(index)];
      const el = renderSlide(slide);
      stage.append(el);
      els.set(id, el);
      const rig = buildRig(slide, el, starts()[index]!, mark(id));
      rigs.set(id, rig);
      attach(rig);
      edited();
      return slide;
    },
    remove(id) {
      if (slides.length <= MIN_SLIDES || !rigs.has(id)) return false;
      detach(rigs.get(id)!);
      rigs.delete(id);
      slides = slides.filter((s) => s.id !== id);
      els.get(id)?.remove();
      els.delete(id);
      edited();
      return true;
    },
    move(from, to) {
      slides = moveItem(slides, from, to);
      edited();
    },
    setTransition(id, transition) {
      const slide = slides.find((s) => s.id === id);
      const old = rigs.get(id);
      if (!slide || !old || slide.transition === transition) return;
      // The slide's own segments are replaced; the ones after it move by the difference.
      slide.transition = transition;
      detach(old);
      const rig = buildRig(slide, els.get(id)!, old.start, mark(id));
      rigs.set(id, rig);
      attach(rig);
      edited();
    },
    time: () => timeline.time,
    isPlaying: () => timeline.state === 'running',
    play,
    pause: () => timeline.pause(),
    toggle() {
      if (timeline.state === 'running') timeline.pause();
      else play();
    },
    restart() {
      timeline.time = 0;
      forward();
      timeline.play();
      track();
    },
    playTo(id) {
      const slide = slides.find((s) => s.id === id);
      if (!slide) return;
      // To the end of the slide's arrival: the chip stops on the settled slide, forwards or backwards.
      timeline.playTo(settleLabel(id, slide.transition));
      track();
    },
    speed: () => rate,
    setSpeed(speed) {
      rate = speed;
      timeline.speed = Math.sign(timeline.speed || 1) * speed;
    },
    // Scrubbing sets `time`, which runs no callbacks: the ruler works from the time it is given.
    scrubStart() {
      resume = timeline.state === 'running';
      timeline.pause();
    },
    scrubTo(t) {
      timeline.time = t;
    },
    scrubEnd() {
      if (resume && timeline.time < total() - 0.05) {
        forward();
        timeline.play();
        track();
      }
      resume = false;
    },
    onTick: (fn) => void ticks.push(fn),
    onEdit: (fn) => void edits.push(fn),
    onCross: (fn) => void crosses.push(fn),
  };
}
