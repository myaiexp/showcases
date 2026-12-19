// Museum Wing scroll: one scrubbed horizontal tween, plus containerAnimation triggers on every painting
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { Hall } from './hall.ts';

gsap.registerPlugin(ScrollTrigger, SplitText);

export interface Layout {
  /** how far the strip travels, which is also how far the scroller scrolls */
  overflow: number;
  /** scroll positions that centre each painting */
  paintings: number[];
  /** scroll positions that bring each room's door into view */
  rooms: number[];
  /** strip width, for the minimap */
  width: number;
}

/** Measures the strip against a stage of the given size; the strip's own x cancels out of the differences */
export function measure(hall: Hall, stageW: number, h: number): Layout {
  const width = hall.strip.scrollWidth;
  const overflow = Math.max(0, width - stageW);
  const x0 = hall.strip.getBoundingClientRect().left;
  const clamp = (v: number): number => Math.round(Math.min(overflow, Math.max(0, v)));
  return {
    overflow,
    width,
    paintings: hall.slots.map((s) => {
      const r = s.el.getBoundingClientRect();
      return clamp(r.left - x0 + r.width / 2 - stageW / 2);
    }),
    rooms: hall.rooms.map((room) => clamp(room.getBoundingClientRect().left - x0 - h * 0.1)),
  };
}

export interface Handles {
  slide: gsap.core.Tween;
  st: ScrollTrigger;
}

/**
 * Call inside the piece's gsap.context. The slide's trigger is a scrubbed ScrollTrigger on the
 * spacer; every painting then gets triggers that watch the slide (containerAnimation), so
 * "left 85%" means "when its left edge is 85% of the way across the stage".
 */
export function buildScroll(o: {
  hall: Hall;
  scroller: HTMLElement;
  track: HTMLElement;
  layout: Layout;
  h: number;
  /** the scroll position and stage width at build time, to set the state of what is already in view */
  scroll0: number;
  stageW: number;
  onScroll: (px: number) => void;
}): Handles {
  const { hall, scroller, track, layout, h } = o;
  const x0 = hall.strip.getBoundingClientRect().left;
  const slide = gsap.to(hall.strip, {
    x: -layout.overflow,
    ease: 'none', // containerAnimation needs a linear slide
    scrollTrigger: {
      scroller,
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => o.onScroll(self.scroll()),
    },
  });
  const st = slide.scrollTrigger;
  if (!st) throw new Error('slide has no ScrollTrigger');

  for (const slot of hall.slots) {
    // Where the slot stands in the stage right now; the triggers only fire on crossing, not for what is already in view
    const r = slot.el.getBoundingClientRect();
    const left = r.left - x0 - Math.min(o.scroll0, layout.overflow);
    const seen = (from: number, to: number): boolean => left < o.stageW * from && left + r.width > o.stageW * to;
    if (seen(0.88, 0.12)) slot.light.classList.add('on');
    // Ceiling light: class changes only, so the trigger starts no tweens
    ScrollTrigger.create({
      scroller,
      trigger: slot.el,
      containerAnimation: slide,
      start: 'left 88%',
      end: 'right 12%',
      toggleClass: { targets: slot.light, className: 'on' },
    });

    // Frame parallax: the painting drifts against the hall as it passes
    gsap.fromTo(
      slot.drift,
      { x: h * 0.04 },
      {
        x: -h * 0.04,
        ease: 'none',
        scrollTrigger: { scroller, trigger: slot.el, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
      },
    );

    // Plaque: the small print rises in, then the description line by line
    const split = SplitText.create(slot.note, { type: 'lines', mask: 'lines' });
    const small = slot.plaque.querySelectorAll('.mw-artist, .mw-title, .mw-meta');
    const reveal = gsap
      .timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: { scroller, trigger: slot.el, containerAnimation: slide, start: 'left 78%', toggleActions: 'play none none reverse' },
      })
      .from(small, { opacity: 0, y: h * 0.03, duration: 0.6, stagger: 0.09 })
      .from(split.lines, { yPercent: 115, duration: 0.7, stagger: 0.1 }, 0.25);
    if (seen(0.78, 0)) reveal.progress(1);
  }
  return { slide, st };
}
