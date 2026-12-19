// A slide and its transition become timeline segments with one label
import { stagger, type AnimationSequence, type SequenceLabelWithTime, type TimelineCallback } from 'motion';
import { slideSeconds, TRANSITION_SECONDS, type Kind, type Transition } from './logic.ts';
import type { Slide } from './slides.ts';

export type Item = AnimationSequence[number];

/** A segment (the handle `move()` and `remove()` take) and how long after its slide starts it begins. */
export interface Part {
  item: Item;
  offset: number;
}

/** Everything one slide put into the timeline. */
export interface Rig {
  id: string;
  /** Where the slide starts now; the segments' own `at` follow it when the timeline moves them. */
  start: number;
  label: SequenceLabelWithTime;
  parts: Part[];
  /** Runs when the playhead plays across the slide's start (not when it is scrubbed). */
  mark: TimelineCallback;
}

const OUT = [0.22, 1, 0.36, 1];
/** How a slide arrives. The slide covers the one before it, so a fade is a crossfade. */
const ARRIVE: Record<Transition, { keyframes: Record<string, unknown>; ease: number[] | string }> = {
  slide: { keyframes: { x: ['100%', '0%'] }, ease: OUT },
  zoom: { keyframes: { scale: [1.35, 1], opacity: [0, 1] }, ease: OUT },
  fade: { keyframes: { opacity: [0, 1] }, ease: 'easeInOut' },
};
/** How far the slow push-in goes while a slide rests. */
const DRIFT: Record<Kind, number> = { title: 1.04, photo: 1.14, quote: 1.05, closing: 1.05 };

/**
 * The segments of one slide, all at absolute times from `start`. Every animation has explicit
 * keyframes, so a rebuilt timeline never reads a starting value from the page.
 */
export function buildRig(slide: Slide, el: HTMLElement, start: number, mark: TimelineCallback): Rig {
  const arrive = TRANSITION_SECONDS[slide.transition];
  const parts: Part[] = [];
  const put = (offset: number, subject: Element | Element[], keyframes: object, options: object): void => {
    parts.push({ offset, item: [subject, keyframes, { ...options, at: start + offset }] as Item });
  };

  const way = ARRIVE[slide.transition];
  put(0, el, way.keyframes, { duration: arrive, ease: way.ease });
  // The push-in spans the slide's whole time, so the story ends when its last slide's rest does.
  put(0, el.querySelector('.se-drift')!, { scale: [1, DRIFT[slide.kind]] }, { duration: slideSeconds(slide), ease: 'linear' });
  const reveals = [...el.querySelectorAll('[data-reveal]')];
  if (reveals.length) {
    const gap = slide.kind === 'quote' ? 0.07 : 0.14;
    put(arrive * 0.5, reveals, { opacity: [0, 1], y: [14, 0] }, { duration: 0.6, ease: 'easeOut', delay: stagger(gap) });
  }
  const rule = el.querySelector('[data-rule]');
  if (rule) put(arrive * 0.7, rule, { scaleX: [0, 1] }, { duration: 0.8, ease: OUT });

  return { id: slide.id, start, label: { name: slide.id, at: start }, parts, mark };
}
