// The town as one SVG, drawn from data: river, parks, streets, a few thousand pixels of buildings
import { seeded } from '@/random.ts';
import { DISTRICTS, PARKS, RIVER, STREETS, WORLD } from './data.ts';
import { distToPolyline } from './logic.ts';

/** A smooth path through the river's points (quadratic curves between midpoints). */
function riverPath(): string {
  const p = RIVER;
  let d = `M${p[0]![0]} ${p[0]![1]}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [x, y] = p[i]!;
    const [nx, ny] = p[i + 1]!;
    d += ` Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  const last = p[p.length - 1]!;
  return `${d} T${last[0]} ${last[1]}`;
}

const inPark = (x: number, y: number, pad: number): boolean =>
  PARKS.some((k) => x > k.x - pad && x < k.x + k.w + pad && y > k.y - pad && y < k.y + k.h + pad);

/** Rectangles for the buildings: a few per block, none on the river or in a park. One path for all of them. */
function buildings(): string {
  const rand = seeded(7);
  const { rows, cols } = STREETS;
  let d = '';
  for (let r = 0; r < rows.length - 1; r++) {
    for (let c = 0; c < cols.length - 1; c++) {
      const x0 = cols[c]! + 12;
      const y0 = rows[r]! + 12;
      const w = cols[c + 1]! - cols[c]! - 24;
      const h = rows[r + 1]! - rows[r]! - 24;
      const n = 2 + Math.floor(rand() * 3);
      for (let i = 0; i < n; i++) {
        const bw = 18 + rand() * (w / 2 - 10);
        const bh = 16 + rand() * (h / 2 - 10);
        const bx = x0 + rand() * (w - bw);
        const by = y0 + rand() * (h - bh);
        const cx = bx + bw / 2;
        const cy = by + bh / 2;
        if (distToPolyline(cx, cy, RIVER) < 46 || inPark(cx, cy, 14)) continue;
        d += `M${bx.toFixed(0)} ${by.toFixed(0)}h${bw.toFixed(0)}v${bh.toFixed(0)}h${(-bw).toFixed(0)}z`;
      }
    }
  }
  return d;
}

function streets(): string {
  const { rows, cols } = STREETS;
  const W = WORLD.w;
  const H = WORLD.h;
  return rows.map((y) => `M-10 ${y}H${W + 10}`).join('') + cols.map((x) => `M${x} -10V${H + 10}`).join('');
}

/** The SVG's markup. It is static: the camera moves the layer it sits in. */
export function townSvg(): string {
  const river = riverPath();
  const parks = PARKS.map(
    (k) => `<rect class="ms-park" x="${k.x}" y="${k.y}" width="${k.w}" height="${k.h}" rx="26"/><path class="ms-trail" d="M${k.x + 24} ${k.y + k.h - 30}q${k.w * 0.3} -${k.h * 0.7} ${k.w * 0.7} -${k.h * 0.3}"/>`,
  ).join('');
  const names = [...PARKS.map((k) => ({ name: k.name.toUpperCase(), x: k.x + k.w / 2, y: k.y + k.h / 2 + 4, park: true })), ...DISTRICTS.map((n) => ({ ...n, park: false }))]
    .map((n) => `<text class="ms-name${n.park ? ' is-park' : ''}" x="${n.x}" y="${n.y}">${n.name}</text>`)
    .join('');
  const st = streets();
  return `<svg class="ms-town" viewBox="0 0 ${WORLD.w} ${WORLD.h}" width="${WORLD.w}" height="${WORLD.h}" aria-hidden="true" focusable="false">
    <rect class="ms-land" width="${WORLD.w}" height="${WORLD.h}"/>
    ${parks}
    <path class="ms-bank" d="${river}"/>
    <path class="ms-water" d="${river}"/>
    <path class="ms-flow" d="${river}"/>
    <path class="ms-road-case" d="${st}"/>
    <path class="ms-road" d="${st}"/>
    <path class="ms-blocks" d="${buildings()}"/>
    ${names}
  </svg>`;
}
