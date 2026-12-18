// Code-drawn specimen illustrations: each mineral is a handful of shaded polygons in one SVG
import type { Mineral, Shape } from './data.ts';

type Tone = (l: number) => string;
const pts = (...p: number[]): string => p.join(' ');
const poly = (p: string, fill: string): string => `<polygon points="${p}" fill="${fill}"/>`;

/** A hexagonal prism with a pointed tip, three shaded faces. */
function prism(t: Tone, cx = 50, base = 88, w = 15, h = 52): string {
  const x = [cx - w * 1.5, cx - w * 0.5, cx + w * 0.7, cx + w * 1.5] as [number, number, number, number];
  const top = base - h;
  const tip = top - w * 1.5;
  return [
    poly(pts(x[0], base, x[0], top, x[1], top, x[1], base), t(34)),
    poly(pts(x[1], base, x[1], top, x[2], top, x[2], base), t(52)),
    poly(pts(x[2], base, x[2], top, x[3], top, x[3], base - 4), t(40)),
    poly(pts(x[0], top, cx, tip, x[1], top), t(46)),
    poly(pts(x[1], top, cx, tip, x[2], top), t(66)),
    poly(pts(x[2], top, cx, tip, x[3], top), t(50)),
  ].join('');
}

/** An isometric cube whose corner sits at (cx, cy). */
function cube(t: Tone, cx: number, cy: number, s: number): string {
  const d = s * 0.5;
  return [
    poly(pts(cx, cy - s, cx + s, cy - d, cx, cy, cx - s, cy - d), t(66)),
    poly(pts(cx - s, cy - d, cx, cy, cx, cy + s, cx - s, cy + d), t(40)),
    poly(pts(cx, cy, cx + s, cy - d, cx + s, cy + d, cx, cy + s), t(30)),
  ].join('');
}

function octa(t: Tone): string {
  return [
    poly(pts(50, 8, 18, 50, 50, 62), t(60)),
    poly(pts(50, 8, 82, 50, 50, 62), t(74)),
    poly(pts(18, 50, 50, 62, 50, 92), t(36)),
    poly(pts(82, 50, 50, 62, 50, 92), t(26)),
    poly(pts(50, 8, 18, 50, 50, 34), t(80)),
  ].join('');
}

/** A leaning rhombohedron: front, top and right parallelograms sharing edges. */
function rhomb(t: Tone): string {
  return [
    poly(pts(18, 40, 62, 40, 50, 88, 6, 88), t(48)),
    poly(pts(18, 40, 36, 14, 80, 14, 62, 40), t(72)),
    poly(pts(62, 40, 80, 14, 68, 62, 50, 88), t(32)),
  ].join('');
}

/** A rough nugget: fan triangles round a centre, each at its own lightness. */
function lump(t: Tone, seed: number): string {
  const n = 9;
  const ring: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 34 + ((Math.sin(seed * 7 + i * 2.3) + 1) / 2) * 12;
    ring.push([50 + Math.cos(a) * r, 52 + Math.sin(a) * r * 0.8]);
  }
  return ring
    .map((p, i) => {
      const q = ring[(i + 1) % n]!;
      return poly(pts(50, 50, p[0], p[1], q[0], q[1]), t(34 + ((i * 37) % 9) * 5));
    })
    .join('');
}

/** Concentric wavy bands, outermost first. */
function banded(t: Tone): string {
  let out = '';
  for (let i = 0; i < 7; i++) {
    const k = 1 - i * 0.13;
    out += `<ellipse cx="${50 + i * 1.6}" cy="${54 - i * 0.8}" rx="${42 * k}" ry="${34 * k}" transform="rotate(${-14 + i * 4} 50 54)" fill="${t(i % 2 ? 24 : 46)}"/>`;
  }
  return out + `<ellipse cx="38" cy="38" rx="10" ry="4" transform="rotate(-30 38 38)" fill="${t(78)}" opacity=".35"/>`;
}

function nodules(t: Tone): string {
  const balls: [number, number, number][] = [[34, 60, 22], [64, 52, 26], [50, 78, 14], [78, 76, 11], [24, 36, 11]];
  return balls
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${t(30)}"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.28}" r="${r * 0.7}" fill="${t(46)}"/><circle cx="${x - r * 0.4}" cy="${y - r * 0.42}" r="${r * 0.22}" fill="${t(82)}" opacity=".7"/>`)
    .join('');
}

const lean = (angle: number, inner: string): string => `<g transform="rotate(${angle} 50 90)">${inner}</g>`;

const DRAW: Record<Shape, (t: Tone, seed: number) => string> = {
  prism: (t) => prism(t, 50, 88, 15, 52),
  cluster: (t) => lean(-24, prism(t, 50, 90, 8, 38)) + lean(22, prism(t, 50, 90, 9, 44)) + lean(-4, prism(t, 50, 90, 12, 56)),
  cube: (t) => cube(t, 50, 70, 32),
  twin: (t) => cube(t, 34, 80, 24) + cube(t, 66, 60, 26),
  octa: (t) => octa(t),
  rhomb: (t) => rhomb(t),
  lump: (t, seed) => lump(t, seed),
  banded: (t) => banded(t),
  nodules: (t) => nodules(t),
};

/** The inline SVG for a mineral. It scales with whatever HTML box it sits in. */
export function specimenSvg(m: Mineral): string {
  const tone: Tone = (l) => `hsl(${m.hue} ${m.sat}% ${l}%)`;
  const seed = m.name.length;
  const body = m.slug === 'smoky-quartz' ? lean(-14, prism(tone, 40, 90, 11, 46)) + lean(10, prism(tone, 62, 90, 13, 56)) : DRAW[m.shape](tone, seed);
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><ellipse cx="50" cy="92" rx="34" ry="4" fill="#000" opacity=".35"/>${body}</svg>`;
}
