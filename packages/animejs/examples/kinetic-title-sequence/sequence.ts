// Choreography: one looping timeline, four scenes overlapping on labels
import { createTimeline, scrambleText, spring, splitText, stagger, svg } from 'animejs';
import { ATTRIBUTION, INK, PAPER, TAGLINE, type Refs } from './stage.ts';

export interface Sequence {
  tl: ReturnType<typeof createTimeline>;
  labels: Record<string, number>;
  revert(): void;
}

/** Per-target value: `a` for even targets, `b` for odd ones. */
const alt = (a: number, b: number) => (_t?: unknown, i = 0): number => (i % 2 ? b : a);

const HIDE = { opacity: 0, duration: 10 };
const SHOW = { opacity: [0, 1], duration: 10 };

export function buildSequence(r: Refs, onUpdate: (tl: Sequence['tl']) => void, autoplay: boolean): Sequence {
  const chars = splitText(r.word, { chars: true });
  const words = splitText(r.rows.map((row) => row.firstElementChild as HTMLElement), { words: true });
  try {
    const drawn = r.strokes.map((p) => svg.createDrawable(p)[0]!);
    const [c1, c2, c3, c4] = r.cards as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];

    const tl = createTimeline({
      loop: true,
      autoplay,
      defaults: { ease: 'outExpo' },
      onUpdate: (self) => onUpdate(self as Sequence['tl']),
    });

    // Labels are the scene starts; every later position is written relative to one.
    tl.label('ember', 0).label('tagline', 3000).label('shot', 6200).label('credits', 10200);

    // Scene 1: the title. Letters drop from above and settle on springs, centre letters first.
    tl.add(c1, SHOW, 'ember')
      .add(r.sun, { opacity: [0, 0.9], scale: [0.35, 0.8], x: [0, 0], y: ['38%', '38%'], duration: 1800 }, 'ember')
      .add(r.kicker, { opacity: [0, 1], y: [14, 0], duration: 800 }, 'ember+=100')
      .add(chars.chars, {
        y: ['-150%', '0%'],
        opacity: [0, 1],
        rotate: { from: alt(-16, 16), to: 0 },
        ease: spring({ bounce: 0.5, duration: 850 }),
        delay: stagger(85, { from: 'center' }),
      }, 'ember+=250')
      .add(r.rule, { scaleX: [0, 1], duration: 1000 }, 'ember+=950')
      // Exit starts while the next card is already arriving.
      .add(chars.chars, {
        y: '-140%', opacity: 0, rotate: alt(10, -10),
        ease: 'inExpo', duration: 520, delay: stagger(50, { from: 'last' }),
      }, 'ember+=2450')
      .add([r.kicker, r.rule], { opacity: 0, duration: 400, ease: 'inQuad' }, 'ember+=2450')
      .add(c1, HIDE, 'tagline+=300');

    // Scene 2: a line resolves out of noise. Monospace keeps the lines from reflowing as it settles.
    tl.add(c2, SHOW, 'tagline')
      .add(r.sun, { x: '-34%', y: '-8%', scale: 1.5, opacity: 0.55, duration: 2400, ease: 'inOutQuart' }, 'tagline-=250')
      .add(r.index, { opacity: [0, 1], x: [-20, 0], duration: 700 }, 'tagline+=100')
      .add(r.tagline, {
        innerHTML: scrambleText({ text: TAGLINE, chars: 'a-zA-Z', from: 'left', revealRate: 70, settleDuration: 600 }),
        duration: 1900, ease: 'inOutQuad',
      }, 'tagline+=150')
      .add(r.attrib, {
        innerHTML: scrambleText({ text: ATTRIBUTION, chars: 'blocks', from: 'center', settleDuration: 500 }),
        opacity: [0, 0.8], duration: 1500, ease: 'inOutQuad',
      }, 'tagline+=1250')
      .add([r.tagline, r.attrib, r.index], { opacity: 0, y: -26, duration: 520, ease: 'inQuad', delay: stagger(70) }, 'tagline+=2650')
      .add(c2, HIDE, 'shot+=200');

    // Scene 3: words flip in on the X axis (each row carries the perspective), a line is drawn under them.
    tl.add(c3, SHOW, 'shot')
      .add(r.sun, { x: '28%', y: '6%', scale: 0.85, opacity: 0.8, duration: 2200, ease: 'inOutQuart' }, 'shot-=300')
      .add(words.words, {
        rotateX: { from: alt(-100, 100), to: 0 },
        y: ['30%', '0%'], opacity: [0, 1], duration: 1300, delay: stagger(170),
      }, 'shot+=100')
      .add(drawn, { draw: ['0 0', '0 1'], duration: 1100, ease: 'inOutQuart', delay: stagger(160) }, 'shot+=1150')
      .add(words.words, {
        rotateX: alt(80, -80), opacity: 0,
        y: '-25%', duration: 600, ease: 'inQuart', delay: stagger(90, { reversed: true }),
      }, 'shot+=3250')
      .add(drawn, { draw: ['0 1', '1 1'], duration: 600, ease: 'inQuart' }, 'shot+=3250')
      .add(c3, HIDE, 'credits+=100');

    // Scene 4: credits wipe in, and the stage flips from ink to paper by tweening two CSS variables.
    tl.add(c4, SHOW, 'credits')
      .add(r.stage, { '--bg': [INK, PAPER], '--fg': [PAPER, INK], duration: 700, ease: 'inOutQuad' }, 'credits')
      .add(r.sun, { x: '40%', y: '-30%', scale: 0.55, opacity: 0.9, duration: 1800, ease: 'inOutQuart' }, 'credits-=200')
      .add(r.credits, {
        clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'], duration: 900,
        ease: 'outQuart', delay: stagger(130),
      }, 'credits+=250')
      .add(r.credits, {
        clipPath: 'inset(0 0% 0 100%)', duration: 600, ease: 'inQuart', delay: stagger(70),
      }, 'credits+=3500')
      .add(r.stage, { '--bg': [PAPER, INK], '--fg': [INK, PAPER], duration: 900, ease: 'inOutQuad' }, 'credits+=3800')
      .add(r.sun, { x: 0, y: '38%', scale: 0.35, opacity: 0, duration: 1000, ease: 'inOutQuad' }, 'credits+=3800')
      .add(c4, HIDE, 'credits+=4700');

    const labels = { ...tl.labels };
    return {
      tl,
      labels,
      revert() {
        tl.revert();
        chars.revert();
        words.revert();
      },
    };
  } catch (err) {
    // A half-built sequence must not leave split elements behind.
    chars.revert();
    words.revert();
    throw err;
  }
}
