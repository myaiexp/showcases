// The static pond: moss ground, a depth gradient (dark teal centre, light shallows), pebbles and a rim of stones
import { seeded } from '@/random.ts';
import type { Pond } from './geometry.ts';
import { sv } from './svg.ts';

let uid = 0;

export interface Floor {
  svg: SVGSVGElement;
  paint(p: Pond): void;
}

const STONES = ['#8d8c83', '#a3a095', '#74766f', '#b5ae9e', '#898b86'];
const PEBBLES = ['#7f8b86', '#9a9684', '#6b7a78', '#a8a28c'];

interface RimPoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
  ang: number;
  sz: number;
}

/** Stones placed along the outline, each with its outward normal; `size` draws a stone's size, which sets the gap to the next. */
function walkRim(p: Pond, size: () => number): RimPoint[] {
  const n = 360;
  const pts = Array.from({ length: n + 1 }, (_, i) => p.edge((i / n) * Math.PI * 2));
  const cum = [0];
  for (let i = 1; i <= n; i++) cum.push(cum[i - 1]! + Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y));
  const total = cum[n]!;
  const out: RimPoint[] = [];
  let at = 0;
  let i = 0;
  while (at < total - 6) {
    while (cum[i + 1]! < at) i++;
    const a = pts[i]!;
    const b = pts[i + 1]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const t = (at - cum[i]!) / (cum[i + 1]! - cum[i]! || 1);
    const tx = (b.x - a.x) / len;
    const ty = (b.y - a.y) / len;
    const sz = size();
    out.push({ sz, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, nx: ty, ny: -tx, ang: (Math.atan2(ty, tx) * 180) / Math.PI });
    at += sz * 2.1;
  }
  return out;
}

function stones(p: Pond, rand: () => number): string {
  const unit = Math.max(7, Math.min(17, p.u * 0.075));
  let s = '';
  // An outer ring of smaller, darker stones first, then the main rim over the water's edge
  for (const [size, push, dark] of [[0.78, 1.45, 0.55], [1, 0.1, 0]] as const) {
    for (const r of walkRim(p, () => unit * size * (0.8 + rand() * 0.6))) {
      const rx = r.sz * (1 + rand() * 0.25);
      const ry = r.sz * (0.72 + rand() * 0.18);
      const cx = r.x + r.nx * unit * push;
      const cy = r.y + r.ny * unit * push;
      const col = STONES[Math.floor(rand() * STONES.length)]!;
      const rot = r.ang + (rand() - 0.5) * 24;
      s += `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rot.toFixed(0)})">`;
      s += `<ellipse cx="1.2" cy="2" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="rgba(0,12,14,.32)"/>`;
      s += `<ellipse rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${col}" stroke="rgba(10,20,20,.4)" stroke-width="1"/>`;
      s += `<ellipse cx="${(-rx * 0.2).toFixed(1)}" cy="${(-ry * 0.25).toFixed(1)}" rx="${(rx * 0.55).toFixed(1)}" ry="${(ry * 0.4).toFixed(1)}" fill="rgba(255,255,240,.16)"/>`;
      if (dark) s += `<ellipse rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="rgba(6,22,16,${dark * 0.55})"/>`;
      s += '</g>';
    }
  }
  return s;
}

export function createFloor(parent: HTMLElement): Floor {
  const id = ++uid;
  const svg = sv('svg', { class: 'floor', 'aria-hidden': 'true' }, parent);
  return {
    svg,
    paint(p) {
      svg.setAttribute('viewBox', `0 0 ${p.w} ${p.h}`);
      const rand = seeded(7);
      const k = Math.max(0.5, p.u / 140);
      let moss = '';
      for (let i = 0; i < 46; i++) {
        const a = rand() * Math.PI * 2;
        const e = p.edge(a, 1.12 + rand() * 0.5);
        moss += `<circle cx="${e.x.toFixed(0)}" cy="${e.y.toFixed(0)}" r="${(1 + rand() * 3.2).toFixed(1)}" fill="rgba(${100 + rand() * 40 | 0},${150 + rand() * 40 | 0},${90 + rand() * 30 | 0},${(0.1 + rand() * 0.18).toFixed(2)})"/>`;
      }
      let pebbles = '';
      for (let i = 0; i < 80; i++) {
        const e = p.edge(rand() * Math.PI * 2, Math.pow(rand(), 0.55) * 0.93);
        const rx = (2 + rand() * 4.5) * k;
        pebbles += `<ellipse cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${(rx * (0.6 + rand() * 0.25)).toFixed(1)}" fill="${PEBBLES[i % PEBBLES.length]}" opacity="${(0.22 + rand() * 0.28).toFixed(2)}" transform="rotate(${(rand() * 180) | 0} ${e.x.toFixed(1)} ${e.y.toFixed(1)})"/>`;
      }
      svg.innerHTML = `
<defs>
  <radialGradient id="kp-water-${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${p.cx} ${p.cy}) scale(${p.a * 1.08} ${p.b * 1.08})">
    <stop offset="0" stop-color="#06222b"/><stop offset=".35" stop-color="#0a3d45"/><stop offset=".7" stop-color="#14686b"/>
    <stop offset=".92" stop-color="#2f9088"/><stop offset="1" stop-color="#52b09c"/>
  </radialGradient>
  <radialGradient id="kp-ground-${id}" gradientUnits="userSpaceOnUse" cx="${p.cx}" cy="${p.cy}" r="${Math.max(p.w, p.h) * 0.75}">
    <stop offset="0" stop-color="#24392b"/><stop offset="1" stop-color="#0f1a14"/>
  </radialGradient>
  <clipPath id="kp-clip-${id}"><path d="${p.d}"/></clipPath>
</defs>
<rect width="${p.w}" height="${p.h}" fill="url(#kp-ground-${id})"/>
${moss}
<path d="${p.d}" fill="url(#kp-water-${id})"/>
<path d="${p.d}" fill="none" stroke="#03171c" stroke-opacity=".3" stroke-width="${(16 * k).toFixed(0)}" clip-path="url(#kp-clip-${id})"/>
<g clip-path="url(#kp-clip-${id})">${pebbles}</g>
${stones(p, rand)}`;
    },
  };
}
