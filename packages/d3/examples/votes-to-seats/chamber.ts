// Hemicycle seat positions in a unit half disc, ordered left to right
import * as d3 from 'd3';

export interface Seat {
  /** -1 (far left) to 1 (far right). */
  x: number;
  /** 0 (the base line) to 1 (the top of the outer row). */
  y: number;
  row: number;
}

/** Radius of the innermost row: the middle stays free for a number. */
export const INNER = 0.4;

interface Rows {
  radii: number[];
  counts: number[];
}

/** Rows whose seat spacing along an arc is about the gap between rows, so dots sit on a grid. */
function planRows(n: number): Rows {
  if (n <= 0) return { radii: [], counts: [] };
  let rows = 1;
  if (n >= 5) {
    let bestErr = Infinity;
    for (let r = 2; r <= 14; r++) {
      const est = (Math.PI * r * (r - 1) * (1 + INNER)) / (2 * (1 - INNER));
      if (Math.abs(est - n) < bestErr) {
        bestErr = Math.abs(est - n);
        rows = r;
      }
    }
  }
  const radii = d3.range(rows).map((i) => (rows === 1 ? 1 : INNER + ((1 - INNER) * i) / (rows - 1)));
  const total = d3.sum(radii);
  const exact = radii.map((r) => (n * r) / total);
  const counts = exact.map(Math.floor);
  const order = d3.range(rows).sort((a, b) => exact[b]! - counts[b]! - (exact[a]! - counts[a]!));
  const left = n - d3.sum(counts);
  for (let k = 0; k < left; k++) counts[order[k % rows]!]!++;
  return { radii, counts };
}

/** `n` seat positions in a unit half disc (y up), ordered left to right by angle, then inner to outer. */
export function chamberSeats(n: number): Seat[] {
  const { radii, counts } = planRows(n);
  const seats: (Seat & { angle: number })[] = [];
  radii.forEach((r, row) => {
    for (let j = 0; j < counts[row]!; j++) {
      const angle = counts[row]! === 1 ? Math.PI / 2 : Math.PI - (Math.PI * j) / (counts[row]! - 1);
      seats.push({ x: r * Math.cos(angle), y: Math.max(0, r * Math.sin(angle)), row, angle });
    }
  });
  seats.sort((a, b) => b.angle - a.angle || a.row - b.row);
  return seats.map(({ x, y, row }) => ({ x, y, row }));
}

/** Dot radius in unit-disc coordinates: just under half the closest spacing, so dots never touch. */
export function seatRadius(n: number): number {
  const { radii, counts } = planRows(n);
  if (radii.length === 0) return 0.05;
  const gap = radii.length > 1 ? radii[1]! - radii[0]! : 1;
  const arc = d3.min(radii, (r, i) => (counts[i]! > 1 ? (Math.PI * r) / (counts[i]! - 1) : Infinity)) ?? gap;
  return 0.43 * Math.min(gap, arc);
}
