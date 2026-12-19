// Morph Clock: the numerals, stroked digit paths that morph into each other
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import type { Live } from '../../shared/live.ts';
import { GLYPHS, GLYPH_H, GLYPH_W } from './glyphs.ts';

gsap.registerPlugin(MorphSVGPlugin, CustomEase);

const NS = 'http://www.w3.org/2000/svg';
const GAP = 18;
const COLON_W = 14;
const PAD = 12;

// One curve per column, left to right: each column settles in its own way
const CURVES = [
  'M0,0 C0.1,0.9 0.3,1 1,1',
  'M0,0 C0.15,0.6 0.3,1.18 0.6,1.08 0.8,1.02 0.88,1 1,1',
  'M0,0 C0.6,0 0.6,1 1,1',
  'M0,0 C0.1,0.9 0.2,1.14 0.45,1.06 0.7,0.98 0.8,1 1,1',
  'M0,0 C0.4,0 0.7,0.3 0.8,1 0.88,1.1 0.95,1 1,1',
  'M0,0 C0.2,0.7 0.25,1 1,1',
];
const SPAN = [0.8, 0.7, 0.85, 0.65, 0.75, 0.55];

interface Column {
  path: SVGPathElement;
  value: number;
  tween: gsap.core.Tween | null;
}

export interface Numerals {
  svg: SVGSVGElement;
  /** Lays out digit and colon cells from a spec such as 'dd:dd'; a no-op when it is unchanged. */
  layout(spec: string): void;
  /** Shows one value per digit column; only the columns that changed morph. */
  show(values: number[], stagger?: number): void;
  /** Puts the digits on screen with no morph (first paint, layout changes). */
  snap(values: number[]): void;
  /** A staggered hop of every digit, ending in a bounce. */
  bounce(): gsap.core.Timeline;
}

const node = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}): SVGElementTagNameMap[K] => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, String(attrs[k]));
  return n;
};

export function createNumerals(host: HTMLElement, live: Live, uid: string): Numerals {
  const eases = CURVES.map((c, i) => CustomEase.create(`morph-clock-col-${i}`, c));

  const svg = node('svg', { class: 'num', 'aria-hidden': 'true' });
  const defs = node('defs');
  const grad = node('linearGradient', { id: `morph-clock-ink-${uid}`, gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: GLYPH_H });
  grad.append(node('stop', { offset: 0, 'stop-color': '#fff4de' }), node('stop', { offset: 1, 'stop-color': '#f7c98c' }));
  defs.append(grad);
  const body = node('g', { class: 'cells', fill: 'none', stroke: `url(#morph-clock-ink-${uid})` });
  svg.append(defs, body);
  host.append(svg);

  let spec = '';
  let cols: Column[] = [];

  return {
    svg,
    layout(next) {
      if (next === spec) return;
      spec = next;
      for (const c of cols) c.tween?.kill();
      body.replaceChildren();
      cols = [];
      let x = 0;
      for (const ch of next) {
        const g = node('g', { transform: `translate(${x},0)` });
        if (ch === ':') {
          g.setAttribute('class', 'colon');
          g.append(node('circle', { cx: COLON_W / 2, cy: 34, r: 4.6 }), node('circle', { cx: COLON_W / 2, cy: 66, r: 4.6 }));
          x += COLON_W + GAP;
        } else {
          const path = node('path', { class: 'glyph', d: GLYPHS[0]! });
          g.append(path);
          cols.push({ path, value: 0, tween: null });
          x += GLYPH_W + GAP;
        }
        body.append(g);
      }
      const w = x - GAP;
      svg.setAttribute('viewBox', `${-PAD} ${-PAD} ${w + PAD * 2} ${GLYPH_H + PAD * 2}`);
    },
    snap(values) {
      cols.forEach((col, i) => {
        col.tween?.kill();
        col.tween = null;
        col.value = values[i] ?? 0;
        col.path.setAttribute('d', GLYPHS[col.value]!);
      });
    },
    show(values, stagger = 0) {
      cols.forEach((col, i) => {
        const v = values[i];
        if (v === undefined) return;
        if (col.value === v) return;
        col.value = v;
        // The previous morph of this digit is cut off; the new one starts from wherever the path is now
        col.tween?.kill();
        col.tween = live.add(
          gsap.to(col.path, {
            duration: SPAN[i % SPAN.length]!,
            delay: stagger * i,
            ease: eases[i % eases.length]!,
            morphSVG: { shape: GLYPHS[v]!, type: 'rotational' },
          }),
        );
      });
    },
    bounce() {
      const paths = cols.map((c) => c.path);
      const tl = gsap.timeline();
      tl.to(paths, { y: -16, duration: 0.22, ease: 'power2.out', stagger: 0.07 }, 0).to(
        paths,
        { y: 0, duration: 0.75, ease: 'bounce.out', stagger: 0.07 },
        0.22,
      );
      return live.add(tl);
    },
  };
}
