// Cover art drawn from a seed: a graded square with one of six motifs, as inline SVG
import type { Album } from './data.ts';

/** Deterministic random numbers in [0, 1) from a seed. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hsl = (h: number, s: number, l: number): string => `hsl(${Math.round(h) % 360} ${s}% ${l}%)`;
const n1 = (v: number): string => v.toFixed(1);

interface Palette {
  deep: string;
  mid: string;
  light: string;
  pop: string;
}

export function paletteOf(seed: number): Palette {
  const h = (seed * 47) % 360;
  return { deep: hsl(h, 55, 18), mid: hsl(h + 38, 64, 44), light: hsl(h + 18, 80, 86), pop: hsl(h + 175, 78, 66) };
}

/** The CSS background behind the motif. */
export function coverGradient(seed: number): string {
  const p = paletteOf(seed);
  return `linear-gradient(155deg, ${p.deep}, ${p.mid})`;
}

type Motif = (r: () => number, p: Palette) => string;

const MOTIFS: Motif[] = [
  // A sun over banded water.
  (r, p) => {
    const cx = 30 + r() * 40;
    const bands = [0, 1, 2, 3, 4].map((i) => `<rect x="0" y="${n1(60 + i * 8.5)}" width="100" height="${n1(2 + i * 1.2)}" fill="${p.light}" opacity="${n1(0.75 - i * 0.12)}"/>`);
    return `<circle cx="${n1(cx)}" cy="44" r="${n1(18 + r() * 8)}" fill="${p.pop}"/>${bands.join('')}`;
  },
  // Concentric rings off to one side.
  (r, p) => {
    const cx = 25 + r() * 50;
    const cy = 25 + r() * 50;
    return [6, 5, 4, 3, 2, 1].map((k) => `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${k * 11}" fill="none" stroke="${k % 2 ? p.light : p.pop}" stroke-width="${n1(2 + r() * 2)}" opacity="${n1(0.35 + (6 - k) * 0.1)}"/>`).join('');
  },
  // Stacked waves.
  (r, p) => {
    const phase = r() * 6;
    return [0, 1, 2, 3, 4, 5].map((i) => {
      const y = 22 + i * 13;
      const amp = 4 + r() * 5;
      const d = Array.from({ length: 9 }, (_, k) => `${k ? 'L' : 'M'}${k * 12.5},${n1(y + Math.sin(k * 0.9 + phase + i) * amp)}`).join(' ');
      return `<path d="${d} L100,100 L0,100 Z" fill="${i % 2 ? p.deep : p.mid}" opacity="0.62"/><path d="${d}" fill="none" stroke="${p.light}" stroke-width="1.4" opacity="0.8"/>`;
    }).join('');
  },
  // A grid of quarter circles and squares.
  (r, p) => {
    const cells: string[] = [];
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
        const kind = Math.floor(r() * 3);
        const [px, py] = [8 + x * 28, 8 + y * 28];
        const fill = [p.light, p.pop, p.deep][Math.floor(r() * 3)]!;
        cells.push(kind === 0 ? `<rect x="${px}" y="${py}" width="26" height="26" fill="${fill}" opacity="0.85"/>` : kind === 1 ? `<path d="M${px},${py + 26} A26,26 0 0 1 ${px + 26},${py} L${px + 26},${py + 26} Z" fill="${fill}" opacity="0.9"/>` : `<circle cx="${px + 13}" cy="${py + 13}" r="12" fill="${fill}" opacity="0.8"/>`);
      }
    }
    return cells.join('');
  },
  // Layered peaks.
  (r, p) => [0, 1, 2].map((i) => {
    const base = 70 + i * 12;
    const pts = [`0,100`, `0,${n1(base)}`];
    for (let k = 1; k <= 4; k++) pts.push(`${k * 20 - 10},${n1(base - 14 - r() * 26)}`, `${k * 20},${n1(base - 2 + r() * 4)}`);
    pts.push('100,100');
    return `<polygon points="${pts.join(' ')}" fill="${[p.light, p.pop, p.deep][i]}" opacity="${n1(0.55 + i * 0.18)}"/>`;
  }).join(''),
  // Rays from a corner.
  (r, p) => {
    const ox = r() < 0.5 ? 0 : 100;
    return Array.from({ length: 9 }, (_, i) => {
      const a = (Math.PI / 2) * (i / 8) + (ox ? Math.PI / 2 : 0);
      return `<line x1="${ox}" y1="0" x2="${n1(ox + Math.cos(a) * 150)}" y2="${n1(Math.sin(a) * 150)}" stroke="${i % 2 ? p.light : p.pop}" stroke-width="${n1(2 + r() * 5)}" opacity="0.6"/>`;
    }).join('');
  },
];

/** The cover's SVG markup (no ids, so many copies can sit on one page). */
export function coverSvg(seed: number): string {
  const motif = MOTIFS[seed % MOTIFS.length]!;
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${motif(rng(seed * 7919), paletteOf(seed))}</svg>`;
}

/** Draws `album`'s cover into `el`. */
export function paintArt(el: HTMLElement, album: Album): void {
  if (el.dataset.album === album.id) return;
  el.dataset.album = album.id;
  el.style.background = coverGradient(album.seed);
  el.innerHTML = coverSvg(album.seed);
}
