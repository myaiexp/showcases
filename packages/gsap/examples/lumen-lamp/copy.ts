// Lumen: each chapter's product copy and its SplitText line masks
import { SplitText } from 'gsap/SplitText';
import { SHADES } from './lamp.ts';

export const CHAPTERS = [
  { id: 'hero', name: 'Arc 02' },
  { id: 'explode', name: 'Anatomy' },
  { id: 'adjust', name: 'Adjust' },
  { id: 'shades', name: 'Shades' },
  { id: 'spec', name: 'Specification' },
] as const;
export type ChapterId = (typeof CHAPTERS)[number]['id'];

export const SPECS = [
  { value: 1200, step: 10, unit: 'lm', label: 'Peak output', decimals: 0 },
  { value: 97, step: 1, unit: 'CRI', label: 'Colour fidelity', decimals: 0 },
  { value: 78, step: 1, unit: 'cm', label: 'Arm reach', decimals: 0 },
  { value: 2.4, step: 0.1, unit: 'kg', label: 'Brass and iron', decimals: 1 },
] as const;

const SHADE_NOTES = ['Pooled reading light', 'A tight task beam', 'A wide, calm wash'];

export interface CopyRefs {
  root: HTMLElement;
  chapters: Record<ChapterId, HTMLElement>;
  headings: Record<ChapterId, HTMLElement>;
  /** Eyebrows, paragraphs and small blocks that rise in under each heading. */
  rises: Record<ChapterId, HTMLElement[]>;
  readout: HTMLElement;
  marker: HTMLElement;
  chips: HTMLElement[];
  specNums: HTMLElement[];
}

function node<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = '', parent?: Element): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  n.className = cls;
  if (text) n.textContent = text;
  parent?.append(n);
  return n;
}

export function buildCopy(): CopyRefs {
  const root = node('div', 'lm-copy');
  const chapters = {} as Record<ChapterId, HTMLElement>;
  const headings = {} as Record<ChapterId, HTMLElement>;
  const rises = {} as Record<ChapterId, HTMLElement[]>;
  const start = (id: ChapterId, eyebrow: string, title: string, body: string): HTMLElement => {
    const ch = node('section', 'lm-ch', '', root);
    ch.dataset.ch = id;
    const e = node('p', 'lm-eyebrow', eyebrow, ch);
    headings[id] = node(id === 'hero' ? 'h1' : 'h2', 'lm-h', title, ch);
    const p = node('p', 'lm-body', body, ch);
    chapters[id] = ch;
    rises[id] = [e, p];
    return ch;
  };

  const hero = start(
    'hero',
    'Lumen · Arc 02',
    'Light that sits down beside you.',
    'A hand-balanced brass desk lamp that gives your work exactly the light the hour asks for, then gets out of the way.',
  );
  const cta = node('div', 'lm-cta', '', hero);
  const buy = node('button', 'lm-btn', 'Reserve yours · €340', cta);
  buy.type = 'button';
  node('span', 'lm-hint', 'Scroll to take it apart', cta);
  rises.hero.push(cta);

  start(
    'explode',
    'Anatomy',
    'Eleven parts. No glue.',
    'Every joint is a machined brass pivot and every spring a tuned steel coil. Take an Arc apart and there is nothing in it a hex key cannot reach.',
  );

  const adjust = start(
    'adjust',
    'Adjust',
    'Two arms, and a dial from candle to noon.',
    'Counterbalanced arms hold any pose you leave them in. The collar slides the light from warm evening to clear daylight without a flicker.',
  );
  const meter = node('div', 'lm-meter', '', adjust);
  const readout = node('div', 'lm-readout', '2700 K', meter);
  const bar = node('div', 'lm-bar', '', meter);
  const marker = node('i', 'lm-marker', '', bar);
  rises.adjust.push(meter);

  const shades = start(
    'shades',
    'Shades',
    'Three shapes, one lamp.',
    'Spun aluminium, powder-coated inside and out. Swap the shade in a quarter turn and the room changes with it.',
  );
  const chipRow = node('div', 'lm-chips', '', shades);
  const chips = SHADES.map((s, i) => {
    const c = node('button', 'lm-chip', '', chipRow);
    c.type = 'button';
    node('b', '', s.name, c);
    node('span', '', SHADE_NOTES[i] ?? '', c);
    return c;
  });
  rises.shades.push(chipRow);

  const spec = start('spec', 'Specification', 'Built to be left on.', 'Rated for fifteen years of evenings. Ships in a week, assembles in a minute, repairs with a screwdriver.');
  const grid = node('div', 'lm-specs', '', spec);
  const specNums = SPECS.map((s) => {
    const cell = node('div', 'lm-spec', '', grid);
    const line = node('div', 'lm-spec-line', '', cell);
    const num = node('b', 'lm-num', (0).toFixed(s.decimals), line);
    node('i', '', s.unit, line);
    node('span', '', s.label, cell);
    return num;
  });
  rises.spec.push(grid);
  const again = node('button', 'lm-btn', 'Reserve yours · €340', spec);
  again.type = 'button';
  rises.spec.push(again);

  return { root, chapters, headings, rises, readout, marker, chips, specNums };
}

/** Splits each heading into masked lines. Call inside a context after fonts load; ctx.revert() restores the text. */
export function splitHeadings(copy: CopyRefs): Record<ChapterId, Element[]> {
  const out = {} as Record<ChapterId, Element[]>;
  for (const { id } of CHAPTERS) {
    const split = SplitText.create(copy.headings[id], { type: 'lines', mask: 'lines', linesClass: 'lm-line' });
    out[id] = split.lines;
  }
  return out;
}
