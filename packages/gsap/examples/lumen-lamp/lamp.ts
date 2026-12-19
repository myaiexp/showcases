// Lumen: the SVG desk lamp, its three shade paths and the geometry the timeline shares
const NS = 'http://www.w3.org/2000/svg';
type Attrs = Record<string, string | number>;

export const BRASS = '#c79a52';
export const PAPER = '#efe8da';
export const IRON = '#2c2926';

// Joints, in the lamp's own coordinates (viewBox 560 x 560)
export const J1 = { x: 150, y: 436 };
export const J2 = { x: 262, y: 236 };
export const J3 = { x: 350, y: 96 };
export const RIM = { x: 350, y: 190 };

/** One closed shade outline: the same four cubic segments every time, so MorphSVG pairs points one to one. */
function shade(neck: number, top: number, wide: number, rim: number, k1: number, k2: number): string {
  const cx = J3.x;
  const f = (n: number): string => n.toFixed(1);
  return [
    `M${f(cx - neck)} ${f(top)}`,
    `C${f(cx - neck)} ${f(top - 7)} ${f(cx + neck)} ${f(top - 7)} ${f(cx + neck)} ${f(top)}`,
    `C${f(cx + neck)} ${f(top + k1)} ${f(cx + wide)} ${f(rim - k2)} ${f(cx + wide)} ${f(rim)}`,
    `C${f(cx + wide * 0.5)} ${f(rim + 10)} ${f(cx - wide * 0.5)} ${f(rim + 10)} ${f(cx - wide)} ${f(rim)}`,
    `C${f(cx - wide)} ${f(rim - k2)} ${f(cx - neck)} ${f(top + k1)} ${f(cx - neck)} ${f(top)}Z`,
  ].join(' ');
}

/** Dome, pendant, saucer, with the rim height and the light-cone width that go with each. */
export const SHADES = [
  { name: 'Dome', d: shade(13, 108, 70, 190, 56, 12), rimY: 190, cone: 1 },
  { name: 'Pendant', d: shade(13, 108, 46, 198, 34, 34), rimY: 198, cone: 0.7 },
  { name: 'Saucer', d: shade(13, 120, 108, 178, 8, 10), rimY: 178, cone: 1.6 },
] as const;

/** Each part's exploded offset, relative to its parent group (upper, spring and elbow ride on the lower arm / upper arm). */
export const OFFSETS = {
  base: { x: -10, y: 44 },
  lower: { x: -28, y: 8 },
  spring: { x: 58, y: 0 },
  upper: { x: 62, y: -48 },
  elbow: { x: -40, y: 20 },
  head: { x: 28, y: -32 },
  shade: { x: 0, y: -28 },
  bulb: { x: 0, y: 38 },
};

export interface View {
  scale: number;
  x: number;
  y: number;
}
/** The lamp group's framing for each chapter (applied about the svg origin). */
export const VIEWS = {
  hero: { scale: 1, x: 34, y: 0 },
  explode: { scale: 0.8, x: 10, y: 58 },
  adjust: { scale: 0.9, x: 50, y: 30 },
  shades: { scale: 1.5, x: -235, y: 25 },
  spec: { scale: 0.78, x: 30, y: 90 },
} satisfies Record<string, View>;

/** On a narrow stage the shades chapter keeps the whole lamp in frame instead of zooming to the head. */
export const NARROW_SHADES: View = { scale: 1.05, x: 20, y: -5 };

export interface Callout {
  line: SVGPathElement;
  dot: SVGCircleElement;
  text: SVGTextElement;
}

export interface LampRefs {
  svg: SVGSVGElement;
  view: SVGGElement;
  desk: SVGGElement;
  pool: SVGEllipseElement;
  base: SVGGElement;
  lower: SVGGElement;
  spring: SVGGElement;
  upper: SVGGElement;
  elbow: SVGGElement;
  head: SVGGElement;
  shadeG: SVGGElement;
  shadePath: SVGPathElement;
  bulbG: SVGGElement;
  glow: SVGCircleElement;
  cone: SVGPathElement;
  /** Everything whose outline is drawn in with DrawSVG. */
  draw: SVGElement[];
  /** Shapes whose fill fades in after the outline. */
  fills: SVGElement[];
  /** The arm bars: thin while drawn, full weight once filled. */
  arms: SVGElement[];
  callouts: Callout[];
}

function make<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs, parent?: Element): SVGElementTagNameMap[K] {
  const n = document.createElementNS(NS, tag);
  for (const k of Object.keys(attrs)) n.setAttribute(k, String(attrs[k]));
  parent?.append(n);
  return n;
}

/** A zigzag spring between two points, `amp` wide, `turns` coils. */
function coil(a: { x: number; y: number }, b: { x: number; y: number }, turns: number, amp: number): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const nx = (dy / len) * amp;
  const ny = (-dx / len) * amp;
  let d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)}`;
  for (let i = 1; i < turns * 2; i++) {
    const t = i / (turns * 2);
    const s = i % 2 ? 1 : -1;
    d += ` L${(a.x + dx * t + nx * s).toFixed(1)} ${(a.y + dy * t + ny * s).toFixed(1)}`;
  }
  return `${d} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

const lerp = (a: { x: number; y: number }, b: { x: number; y: number }, t: number): { x: number; y: number } => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/** Builds the lamp and its callout layer; returns the elements the timeline animates. */
export function buildLamp(): LampRefs {
  const svg = make('svg', { viewBox: '0 0 560 560', class: 'lm-lamp', role: 'img', 'aria-label': 'The Lumen Arc desk lamp' });
  const draw: SVGElement[] = [];
  const fills: SVGElement[] = [];
  const arms: SVGElement[] = [];
  const stroke = { stroke: PAPER, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };

  const defs = make('defs', {}, svg);
  const lin = (id: string, vertical: boolean, stops: [number, string, number?][]): void => {
    const g = make('linearGradient', { id, x1: 0, y1: 0, x2: vertical ? 0 : 1, y2: vertical ? 1 : 0 }, defs);
    for (const [o, c, op] of stops) make('stop', { offset: o, 'stop-color': c, 'stop-opacity': op ?? 1 }, g);
  };
  lin('lm-g-shade', false, [[0, '#b3a88f'], [0.35, '#f2ead8'], [0.7, '#d8cdb5'], [1, '#9a8f78']]);
  lin('lm-g-iron', true, [[0, '#4a4540'], [1, '#221f1c']]);
  lin('lm-g-bulb', true, [[0, '#fff8e6'], [1, '#ffe2a3']]);
  const cone = make('linearGradient', { id: 'lm-g-cone', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  make('stop', { offset: 0, style: 'stop-color:var(--lm-tint)', 'stop-opacity': 0.62 }, cone);
  make('stop', { offset: 1, style: 'stop-color:var(--lm-tint)', 'stop-opacity': 0 }, cone);
  const glowG = make('radialGradient', { id: 'lm-g-glow' }, defs);
  make('stop', { offset: 0, style: 'stop-color:var(--lm-tint)', 'stop-opacity': 0.9 }, glowG);
  make('stop', { offset: 1, style: 'stop-color:var(--lm-tint)', 'stop-opacity': 0 }, glowG);
  const poolG = make('radialGradient', { id: 'lm-g-pool' }, defs);
  make('stop', { offset: 0, style: 'stop-color:var(--lm-tint)', 'stop-opacity': 0.5 }, poolG);
  make('stop', { offset: 1, style: 'stop-color:var(--lm-tint)', 'stop-opacity': 0 }, poolG);

  const view = make('g', { class: 'lm-view' }, svg);
  const desk = make('g', {}, view);
  const pool = make('ellipse', { cx: 380, cy: 508, rx: 190, ry: 20, fill: 'url(#lm-g-pool)' }, desk);
  const deskLine = make('path', { d: 'M0 508 H560', stroke: '#4d463d', 'stroke-width': 2 }, desk);
  draw.push(deskLine);

  // Base: a weighted puck, its top face, and the collar the first joint sits on
  const base = make('g', {}, view);
  const puck = make(
    'path',
    { d: 'M72 480 V492 C72 502 108 508 150 508 C192 508 228 502 228 492 V480 C228 472 192 466 150 466 C108 466 72 472 72 480Z', fill: 'url(#lm-g-iron)', ...stroke },
    base,
  );
  const face = make('ellipse', { cx: 150, cy: 480, rx: 78, ry: 14, fill: 'none', stroke: BRASS, 'stroke-width': 2 }, base);
  const collar = make('path', { d: 'M134 468 V442 H166 V468', fill: 'url(#lm-g-iron)', ...stroke }, base);
  draw.push(puck, face, collar);
  fills.push(puck, collar);

  // Lower arm: two bars and the tuned springs between them, then the elbow
  const lower = make('g', {}, base);
  const springG = make('g', {}, lower);
  const upper = make('g', {}, lower);
  const elbow = make('g', {}, upper);
  const barOf = (a: { x: number; y: number }, b: { x: number; y: number }, off: number, parent: Element): SVGPathElement => {
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const nx = ((b.y - a.y) / len) * off;
    const ny = (-(b.x - a.x) / len) * off;
    const bar = make(
      'path',
      { d: `M${a.x + nx} ${a.y + ny} L${b.x + nx} ${b.y + ny}`, fill: 'none', stroke: BRASS, 'stroke-width': 7, 'stroke-linecap': 'round' },
      parent,
    );
    draw.push(bar);
    arms.push(bar);
    return bar;
  };
  barOf(J1, J2, -8, lower);
  barOf(J1, J2, 8, lower);
  const spring = make(
    'path',
    { d: coil(lerp(J1, J2, 0.2), lerp(J1, J2, 0.78), 8, 9), fill: 'none', stroke: PAPER, 'stroke-width': 1.6, 'stroke-linejoin': 'round' },
    springG,
  );
  draw.push(spring);

  // Upper arm and its two joints; the head hangs from the far one
  barOf(J2, J3, -6, upper);
  barOf(J2, J3, 6, upper);
  const joint = (p: { x: number; y: number }, r: number, parent: Element): void => {
    const c = make('circle', { cx: p.x, cy: p.y, r, fill: IRON, stroke: BRASS, 'stroke-width': 3 }, parent);
    const pin = make('circle', { cx: p.x, cy: p.y, r: r * 0.32, fill: BRASS }, parent);
    draw.push(c);
    fills.push(c, pin);
  };
  joint(J1, 12, base);
  joint(J2, 11, elbow);

  // Head: the light first (behind), then bulb, shade and the hinge
  const head = make('g', {}, upper);
  const cone0 = make('path', { d: `M${RIM.x - 30} ${RIM.y} L${RIM.x - 135} 508 H${RIM.x + 135} L${RIM.x + 30} ${RIM.y}Z`, fill: 'url(#lm-g-cone)' }, head);
  const glow = make('circle', { cx: RIM.x, cy: RIM.y - 2, r: 110, fill: 'url(#lm-g-glow)' }, head);
  const bulbG = make('g', {}, head);
  const bulb = make('circle', { cx: RIM.x, cy: 188, r: 15, fill: 'url(#lm-g-bulb)', ...stroke, 'stroke-width': 1.5 }, bulbG);
  draw.push(bulb);
  fills.push(bulb);
  const shadeG = make('g', {}, head);
  const shadePath = make('path', { d: SHADES[0].d, fill: 'url(#lm-g-shade)', ...stroke }, shadeG);
  draw.push(shadePath);
  fills.push(shadePath);
  joint(J3, 9, head);

  const callouts = buildCallouts(svg);
  return { svg, view, desk, pool, base, lower, spring: springG, upper, elbow, head, shadeG, shadePath, bulbG, glow, cone: cone0, draw, fills, arms, callouts };
}

/** Leader lines for the exploded view; anchors are where each part ends up once separated. */
function buildCallouts(svg: SVGSVGElement): Callout[] {
  const layer = make('g', { class: 'lm-callouts' }, svg);
  const v: View = VIEWS.explode;
  const o = OFFSETS;
  const sum = (...ps: { x: number; y: number }[]): { x: number; y: number } => ({ x: ps.reduce((a, p) => a + p.x, 0), y: ps.reduce((a, p) => a + p.y, 0) });
  const at = (x: number, y: number, ...off: { x: number; y: number }[]): [number, number] => {
    const d = sum(...off);
    return [(x + d.x) * v.scale + v.x, (y + d.y) * v.scale + v.y];
  };
  const mid = lerp(J2, J3, 0.5);
  const sp = lerp(J1, J2, 0.49);
  const lo = lerp(J1, J2, 0.1);
  const parts: { label: string; p: [number, number] }[] = [
    { label: 'Spun shade', p: at(RIM.x, 149, o.lower, o.upper, o.head, o.shade) },
    { label: 'Upper arm', p: at(mid.x, mid.y, o.lower, o.upper) },
    { label: 'LED bulb', p: at(RIM.x, 188, o.lower, o.upper, o.head, o.bulb) },
    { label: 'Friction joint', p: at(J2.x, J2.y, o.lower, o.upper, o.elbow) },
    { label: 'Tuned spring', p: at(sp.x, sp.y, o.lower, o.spring) },
    { label: 'Lower arm', p: at(lo.x, lo.y, o.lower) },
    { label: 'Weighted base', p: at(150, 488, o.base) },
  ];
  return parts.map(({ label, p }) => {
    const [x, y] = p;
    const line = make('path', { d: `M${x.toFixed(1)} ${y.toFixed(1)} H430`, fill: 'none', stroke: BRASS, 'stroke-width': 1.5 }, layer);
    const dot = make('circle', { cx: x, cy: y, r: 3.5, fill: BRASS }, layer);
    const text = make('text', { x: 438, y: y + 5, class: 'lm-callout' }, layer);
    text.textContent = label;
    return { line, dot, text };
  });
}
