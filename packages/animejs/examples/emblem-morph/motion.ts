// The choreography: forever-turning rings, the line-drawing timeline and the morph timeline
import { animate, createTimeline, scrambleText, stagger, svg, utils } from 'animejs';
import type { Art } from './art.ts';
import { EMBLEMS, dotTarget, rayTarget, type Emblem, type Palette } from './emblems.ts';

export interface Refs {
  root: HTMLElement;
  title: HTMLElement;
  motto: HTMLElement;
}

const VARS: Record<keyof Palette, string> = {
  bg: '--em-bg',
  bg2: '--em-bg2',
  ink: '--em-ink',
  fill: '--em-fill',
  glow: '--em-glow',
};

const paletteVars = (p: Palette): Record<string, string> =>
  Object.fromEntries((Object.keys(VARS) as (keyof Palette)[]).map((k) => [VARS[k], p[k]]));

const scramble = (text: string) => scrambleText({ text, chars: 'A-Z', revealRate: 28, cursor: '' });

// Everything the emblem does with no input: each layer turns for good, neighbours opposite ways.
export const startIdle = (art: Art): void => {
  const periods = [160000, 90000, -120000, 100000, -70000];
  animate(art.turners, {
    rotate: (_el?: unknown, i = 0) => (periods[i]! < 0 ? -360 : 360),
    duration: (_el?: unknown, i = 0) => Math.abs(periods[i]!),
    ease: 'linear',
    loop: true,
  });
};

export const paintInstant = (refs: Refs, e: Emblem): void => {
  utils.set(refs.root, paletteVars(e.palette));
  refs.title.textContent = e.title;
  refs.motto.textContent = e.motto;
  refs.title.setAttribute('aria-label', e.title);
};

export interface Motion {
  /** Replay the line drawing, then bloom the fills, for the emblem at `index`. */
  draw(index: number, onDone?: () => void): void;
  /** Morph the shapes and re-stagger rays and dots to the emblem at `index`. */
  morph(index: number, onDone?: () => void): void;
  stop(): void;
}

export const createMotion = (art: Art, refs: Refs): Motion => {
  // One channel for every transition: starting a new one cancels the last, so nothing piles up.
  let current: ReturnType<typeof createTimeline> | undefined;
  const begin = (onDone?: () => void): ReturnType<typeof createTimeline> => {
    current?.cancel();
    const tl = createTimeline({ onComplete: () => onDone?.() });
    current = tl;
    return tl;
  };

  const draw = (index: number, onDone?: () => void): void => {
    const e = EMBLEMS[index]!;
    // A redraw during a morph must not leave the palette between two emblems.
    paintInstant(refs, e);
    const radii = art.dots.map((_, k) => dotTarget(e, k).r);
    // Snap everything to the new emblem, then start from an empty page.
    art.glyph.setAttribute('d', e.glyph);
    art.ringA.setAttribute('d', e.ringA);
    art.ringB.setAttribute('d', e.ringB);
    art.rays.forEach((ray, k) => utils.set(ray, rayTarget(e, k)));
    art.dots.forEach((dot, k) => utils.set(dot, { ...dotTarget(e, k), r: 0 }));
    utils.set(art.glyph, { fillOpacity: 0 });
    utils.set(art.core, { r: 0 });
    utils.set(art.ticks, { opacity: 0 });
    for (const s of art.strokes) s.draw = '0 0';

    const tl = begin(onDone);
    tl.add(art.strokes, {
      draw: ['0 0', '0 1'],
      // Rings and glyph first, then the rays sweep round.
      delay: (_el?: unknown, i = 0) => (i < 4 ? i * 240 : 800 + (i - 4) * 22),
      duration: 1100,
      ease: 'inOutQuad',
    }, 0);
    tl.add(art.ticks, { opacity: [0, 1], duration: 1200, ease: 'outQuad' }, 600);
    tl.add(art.glyph, { fillOpacity: [0, 0.92], duration: 900, ease: 'outQuad' }, 1500);
    tl.add(art.core, { r: [0, 6], duration: 800, ease: 'outElastic(1, .6)' }, 1800);
    tl.add(art.dots, {
      r: (_el?: unknown, k = 0) => radii[k]!,
      delay: stagger(70),
      duration: 700,
      ease: 'outBack',
    }, 2000);
    tl.add(refs.title, { innerHTML: scramble(e.title), duration: 1400, ease: 'linear' }, 300);
    tl.add(refs.motto, { innerHTML: scramble(e.motto), duration: 1400, ease: 'linear' }, 900);
  };

  const morph = (index: number, onDone?: () => void): void => {
    const e = EMBLEMS[index]!;
    // A morph may interrupt the opening draw: finish the line work and ticks first.
    for (const s of art.strokes) s.draw = '0 1';
    utils.set(art.ticks, { opacity: 1 });
    art.targets.glyph.setAttribute('d', e.glyph);
    art.targets.ringA.setAttribute('d', e.ringA);
    art.targets.ringB.setAttribute('d', e.ringB);

    const tl = begin(onDone);
    tl.add(refs.root, { ...paletteVars(e.palette), duration: 1500, ease: 'outQuad' }, 0);
    tl.add(art.glyph, { d: svg.morphTo(art.targets.glyph), fillOpacity: 0.92, duration: 1300, ease: 'inOutCubic' }, 0);
    tl.add(art.ringA, { d: svg.morphTo(art.targets.ringA), duration: 1400, ease: 'inOutCubic' }, 90);
    tl.add(art.ringB, { d: svg.morphTo(art.targets.ringB), duration: 1500, ease: 'inOutCubic' }, 180);
    tl.add(art.core, { r: [{ to: 11, duration: 450 }, { to: 6, duration: 900, ease: 'outElastic(1, .5)' }] }, 200);
    tl.add(art.rays, {
      x1: (_el?: unknown, k = 0) => rayTarget(e, k).x1,
      y1: (_el?: unknown, k = 0) => rayTarget(e, k).y1,
      x2: (_el?: unknown, k = 0) => rayTarget(e, k).x2,
      y2: (_el?: unknown, k = 0) => rayTarget(e, k).y2,
      opacity: (_el?: unknown, k = 0) => rayTarget(e, k).opacity,
      delay: stagger(16, { from: 'center' }),
      duration: 900,
      ease: 'inOutQuart',
    }, 220);
    tl.add(art.dots, {
      cx: (_el?: unknown, k = 0) => dotTarget(e, k).cx,
      cy: (_el?: unknown, k = 0) => dotTarget(e, k).cy,
      r: (_el?: unknown, k = 0) => dotTarget(e, k).r,
      delay: stagger(45),
      duration: 1000,
      ease: 'outBack',
    }, 350);
    tl.add(refs.title, { innerHTML: scramble(e.title), duration: 1300, ease: 'linear' }, 300);
    tl.add(refs.motto, { innerHTML: scramble(e.motto), duration: 1300, ease: 'linear' }, 700);
    refs.title.setAttribute('aria-label', e.title);
  };

  return {
    draw,
    morph,
    stop: () => {
      current?.revert();
      current = undefined;
    },
  };
};
