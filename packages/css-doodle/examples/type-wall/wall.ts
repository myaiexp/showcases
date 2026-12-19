// Type wall: pure logic for the line of type (cleaning, word tokens, fitting the size) and the doodle code
export const MAX_LINE = 40;
export const DEFAULT_LINE = 'Say it loud';
/** Words longer than this are cut into chunks, so a phone never gets one unbreakable row. */
export const CHUNK = 8;

export const PRESETS = ['Say it loud', 'Make some noise', 'Hello there', 'Good morning sunshine', 'Tiny words big type'];
export const CARD_LINES = ['Say it loud', 'Letters at play', 'Tap me'];

/** What a reader typed → a line that is safe to set: no control characters, one space between words. */
export function cleanLine(raw: string): string {
  // eslint-disable-next-line no-control-regex
  const flat = raw.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\ufeff]/g, ' ');
  return [...flat.replace(/\s+/g, ' ').trim()].slice(0, MAX_LINE).join('').trim();
}

export interface Token {
  text: string;
  /** A space follows this chunk (false inside a long word that was cut). */
  space: boolean;
}

/** Splits a cleaned line into the word chunks that become `.w` spans. */
export function tokens(line: string, chunk = CHUNK): Token[] {
  const out: Token[] = [];
  for (const word of line.split(' ').filter(Boolean)) {
    const chars = [...word];
    for (let i = 0; i < chars.length; i += chunk) {
      out.push({ text: chars.slice(i, i + chunk).join(''), space: i + chunk >= chars.length });
    }
  }
  return out;
}

/** Advance of one letter tile and the gap after a word, in em (the CSS in style.css uses the same). */
export const LETTER_EM = 1.02;
export const GAP_EM = 0.32;
export const LINE_EM = 1.2;

/** Greedy wrap into rows of chunk counts, the way the browser breaks the inline-block words. */
export function rows(toks: Token[], size: number, width: number): number {
  let n = 1;
  let x = 0;
  for (const t of toks) {
    const w = [...t.text].length * LETTER_EM * size;
    if (x > 0 && x + w > width) {
      n += 1;
      x = 0;
    }
    x += w + (t.space ? GAP_EM * size : 0);
  }
  return n;
}

/** The largest font size (px) at which the line fits a box, between `min` and `max`. */
export function fitSize(line: string, width: number, height: number, max = 200, min = 18, chunk = CHUNK): number {
  const toks = tokens(line, chunk);
  if (!toks.length) return min;
  const widest = Math.max(...toks.map((t) => [...t.text].length)) * LETTER_EM;
  for (let size = max; size > min; size -= 2) {
    if (widest * size <= width && rows(toks, size, width) * LINE_EM * size <= height) return size;
  }
  return min;
}

/** Tries shorter word chunks too (more, shorter rows) and keeps the one that sets the type largest. */
export function bestFit(line: string, width: number, height: number, max = 200): { size: number; chunk: number } {
  let best = { size: fitSize(line, width, height, max), chunk: CHUNK };
  for (let chunk = CHUNK - 1; chunk >= 4; chunk--) {
    const size = fitSize(line, width, height, max, 18, chunk);
    if (size > best.size * 1.12) best = { size, chunk };
  }
  return best;
}

let serial = 0;
/** An id for this mount's heading: two mounts (card and full view) never share cells. */
export function uniqueId(): string {
  serial += 1;
  return `tw-${serial.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** The selector for `cells`: every letter of every word chunk inside the heading. */
export const cellsOf = (id: string): string => `#${id} .w::letters`;

export const PALETTE = ['#e8452c', '#1f4fc4', '#f4b52e', '#17725a', '#f3a7b6', '#1b1714'];
export const PAPER = '#f4ecd9';
export const INK = '#1b1714';

/** The doodle's rules for every letter. Static: the typed text never goes into this code. */
export function wallCode(): string {
  return `
    display: inline-block;
    position: relative;
    isolation: isolate;
    width: .96em;
    height: 1em;
    margin: .1em .03em;
    text-align: center;
    --k: @ri(1, 6);
    --c: @p(k: ${PALETTE.join(', ')});
    --ink: @p(k: ${[PAPER, PAPER, INK, PAPER, INK, PAPER].join(', ')});
    color: var(--ink);
    --w: $(sin(@t / 380 + @i * .6));
    translate: 0 $%(w * -4);
    rotate: $deg(w * 2.5);
    --n: $(max(0, 1 - hypot(@udx, @udy) / 110));
    scale: $(1 + n * .2);
    ::before {
      content: '';
      position: absolute;
      inset: -.12em -.14em;
      z-index: -1;
      background: var(--c);
      clip-path: @shape(r: @R.t(.9, 1));
      rotate: $deg(sin(@t / 900 + @i) * 7);
    }
  `;
}
