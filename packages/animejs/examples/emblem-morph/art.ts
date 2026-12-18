// Builds the emblem's SVG: pooled rotating layers, line-work strokes, fills and hidden morph targets
import { svg } from 'animejs';
import { DOT_POOL, EMBLEMS, RAY_POOL, dotTarget, rayTarget, type Emblem } from './emblems.ts';

const NS = 'http://www.w3.org/2000/svg';

const make = <K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  parent?: Element,
): SVGElementTagNameMap[K] => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent?.append(node);
  return node;
};

export interface Art {
  svg: SVGSVGElement;
  /** Outer groups: they turn forever, in opposite directions. */
  turners: SVGGElement[];
  /** Inner groups the pointer spins (createAnimatable), one per turner. */
  spinners: SVGGElement[];
  glyph: SVGPathElement;
  ringA: SVGPathElement;
  ringB: SVGPathElement;
  core: SVGCircleElement;
  ring: SVGCircleElement;
  ticks: SVGCircleElement;
  rays: SVGLineElement[];
  dots: SVGCircleElement[];
  /** Hidden paths that hold the destination `d` for svg.morphTo. */
  targets: { glyph: SVGPathElement; ringA: SVGPathElement; ringB: SVGPathElement };
  /** Every stroke that draws itself, as svg.createDrawable proxies. */
  strokes: ReturnType<typeof svg.createDrawable>;
}

export const buildArt = (): Art => {
  const root = make('svg', { viewBox: '-100 -100 200 200', class: 'em-svg', 'aria-hidden': 'true' });
  const first: Emblem = EMBLEMS[0]!;

  // Each layer is turner (turns forever) > spinner (pointer offset) > content.
  const layer = (cls: string): { turner: SVGGElement; spinner: SVGGElement } => {
    const turner = make('g', { class: `em-turn ${cls}` }, root);
    return { turner, spinner: make('g', { class: 'em-spin' }, turner) };
  };

  const tickL = layer('em-l-ticks');
  const ticks = make('circle', { r: 96, class: 'em-ticks', 'stroke-dasharray': '0.8 4.2' }, tickL.spinner);
  const ring = make('circle', { r: 91, class: 'em-line em-hair' }, tickL.spinner);

  const rayL = layer('em-l-rays');
  const rays = Array.from({ length: RAY_POOL }, (_, i) =>
    make('line', { class: 'em-line em-ray', ...rayTarget(first, i) }, rayL.spinner));

  const bL = layer('em-l-b');
  const ringB = make('path', { class: 'em-line em-ringb', d: first.ringB }, bL.spinner);
  const aL = layer('em-l-a');
  const ringA = make('path', { class: 'em-line em-ringa', d: first.ringA }, aL.spinner);

  const dotL = layer('em-l-dots');
  const dots = Array.from({ length: DOT_POOL }, (_, i) =>
    make('circle', { class: 'em-dot', ...dotTarget(first, i) }, dotL.spinner));

  const glyph = make('path', { class: 'em-line em-glyph', d: first.glyph }, root);
  const core = make('circle', { class: 'em-core', r: 6 }, root);

  const hidden = make('g', { class: 'em-hidden' }, root);
  const targets = {
    glyph: make('path', { d: first.glyph }, hidden),
    ringA: make('path', { d: first.ringA }, hidden),
    ringB: make('path', { d: first.ringB }, hidden),
  };

  const strokes = svg.createDrawable([ring, ringB, ringA, glyph, ...rays]);
  return {
    svg: root,
    turners: [tickL.turner, rayL.turner, bL.turner, aL.turner, dotL.turner],
    spinners: [tickL.spinner, rayL.spinner, bL.spinner, aL.spinner, dotL.spinner],
    glyph, ringA, ringB, core, ring, ticks, rays, dots, targets, strokes,
  };
};
