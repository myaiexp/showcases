// The slide kinds drawn in code and the invented story they tell
import { landscapeSvg } from './art.ts';
import type { Kind, Timed, Transition } from './logic.ts';

export interface Slide extends Timed {
  id: string;
  /** Draws the photo, and tints the cards. */
  seed: number;
  /** Heading lines, the quote's words, or the photo's caption. */
  lines: string[];
  /** A small line above or below: kicker, byline, place. */
  note: string;
}

export const KIND_NAMES: Record<Kind, string> = { title: 'Title', photo: 'Photo', quote: 'Quote', closing: 'Closing' };
export const KINDS: readonly Kind[] = ['title', 'photo', 'quote', 'closing'];

type Draft = Omit<Slide, 'id'>;

/** The story that is on screen to begin with: a rail trip north. */
export const OPENING: readonly (Draft & { transition: Transition })[] = [
  { kind: 'title', transition: 'fade', seed: 2, lines: ['The Long Way', 'to Nordvik'], note: 'A rail diary' },
  { kind: 'photo', transition: 'slide', seed: 3, lines: ['Platform 4, 06:12'], note: 'Day one' },
  { kind: 'photo', transition: 'zoom', seed: 1, lines: ['The slow ferry across Hallfjord'], note: 'Day one' },
  { kind: 'quote', transition: 'fade', seed: 4, lines: ['We missed the ferry and found the better road.'], note: 'Ines, day two' },
  { kind: 'photo', transition: 'slide', seed: 5, lines: ['The pass at noon'], note: 'Day three' },
  { kind: 'closing', transition: 'zoom', seed: 0, lines: ['Nordvik, 19:40', 'Thanks for riding along'], note: 'End of the line' },
];

/** What a newly added slide says, by kind; `n` picks from a few invented lines. */
const FRESH: Record<Kind, Draft[]> = {
  title: [
    { kind: 'title', transition: 'fade', seed: 1, lines: ['Part Two', 'The Northern Line'], note: 'Chapter' },
    { kind: 'title', transition: 'zoom', seed: 3, lines: ['Harbour Days'], note: 'Interlude' },
  ],
  photo: [
    { kind: 'photo', transition: 'slide', seed: 6, lines: ['Lantern street, after rain'], note: 'Day two' },
    { kind: 'photo', transition: 'zoom', seed: 7, lines: ['Salt flats at dusk'], note: 'Day four' },
    { kind: 'photo', transition: 'fade', seed: 8, lines: ['Ridge walk above the tree line'], note: 'Day four' },
  ],
  quote: [
    { kind: 'quote', transition: 'fade', seed: 2, lines: ['The map said two hours. The road said take your time.'], note: 'Tomas, day three' },
    { kind: 'quote', transition: 'slide', seed: 5, lines: ['Every station had one bench facing the water.'], note: 'Ines, day four' },
  ],
  closing: [
    { kind: 'closing', transition: 'fade', seed: 4, lines: ['See you in spring', 'Same train, new road'], note: 'Until next time' },
    { kind: 'closing', transition: 'zoom', seed: 6, lines: ['The end'], note: 'Nordvik Rail Diary' },
  ],
};

export function freshSlide(kind: Kind, id: string, n: number): Slide {
  const pool = FRESH[kind];
  return { ...pool[n % pool.length]!, id, lines: [...pool[n % pool.length]!.lines] };
}

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Body markup of one slide. Parts that reveal in the story carry `data-reveal`, the rule `data-rule`. */
function body(s: Slide): string {
  switch (s.kind) {
    case 'photo':
      return `<div class="se-art">${landscapeSvg(s.seed)}</div><div class="se-shade"></div>
        <p class="se-cap"><b data-reveal>${esc(s.lines[0] ?? '')}</b><span data-reveal>${esc(s.note)}</span></p>`;
    case 'quote':
      return `<blockquote class="se-quote">${(s.lines[0] ?? '')
        .split(' ')
        .map((w) => `<span data-reveal>${esc(w)}</span>`)
        .join(' ')}</blockquote><p class="se-by" data-reveal>${esc(s.note)}</p>`;
    case 'closing':
      return `<div class="se-ring"><i class="se-rule" data-rule></i></div>
        <h2 class="se-h">${s.lines.map((l) => `<span data-reveal>${esc(l)}</span>`).join('')}</h2><p class="se-by" data-reveal>${esc(s.note)}</p>`;
    default:
      return `<p class="se-kicker" data-reveal>${esc(s.note)}</p>
        <h2 class="se-h">${s.lines.map((l) => `<span data-reveal>${esc(l)}</span>`).join('')}</h2><i class="se-rule" data-rule></i>`;
  }
}

/** One slide as an element that fills its box: the stage's copy is animated, the strip's copy is a still. */
export function renderSlide(s: Slide): HTMLElement {
  const el = document.createElement('div');
  el.className = 'se-slide';
  el.dataset.kind = s.kind;
  el.style.setProperty('--hue', String((s.seed * 47 + 200) % 360));
  el.innerHTML = `<div class="se-drift">${body(s)}</div>`;
  return el;
}

/** A short name for a slide in labels and screen-reader text. */
export const slideName = (s: Slide): string => (s.kind === 'quote' ? 'Quote' : (s.lines[0] ?? KIND_NAMES[s.kind]));
