// The front page's engraving, drawn in code: a hatched night sky with a shaded moon in a ticked ring
const NS = 'http://www.w3.org/2000/svg';

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Segments `[x1, y1, x2, y2]` of parallel hatch lines across a box, cut into short pieces. */
function hatch(
  box: number,
  angle: number,
  step: number,
  piece: number,
  darkness: (x: number, y: number) => number,
  buckets: string[][],
): void {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const nx = -dy;
  const ny = dx;
  const reach = box * 0.75;
  for (let o = -reach; o <= reach; o += step) {
    for (let s = -reach; s < reach; s += piece) {
      const x1 = 100 + nx * o + dx * s;
      const y1 = 100 + ny * o + dy * s;
      const x2 = x1 + dx * piece;
      const y2 = y1 + dy * piece;
      const d = darkness((x1 + x2) / 2, (y1 + y2) / 2);
      if (d < 0.08) continue;
      const k = Math.min(buckets.length - 1, Math.floor(d * buckets.length));
      buckets[k]!.push(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`);
    }
  }
}

function strokes(buckets: string[][], max: number, extra = ''): string {
  return buckets
    .map((segs, i) =>
      segs.length
        ? `<path d="${segs.join('')}" stroke-width="${(0.25 + (max * (i + 1)) / buckets.length).toFixed(2)}" ${extra}/>`
        : '',
    )
    .join('');
}

let serial = 0;

/** SVG markup of the moon engraving; it paints with `currentColor` and a `--bs-paper` fill. Ids are unique per call. */
export function moonSvg(): string {
  const id = `bs-${serial++}`;
  const mx = 112;
  const my = 90;
  const mr = 44;
  // Light comes from the upper left, so the shade deepens toward the lower right.
  const shade = (x: number, y: number): number => {
    const d = Math.hypot(x - mx, y - my);
    if (d > mr) return 0;
    const p = ((x - mx) * 0.7 + (y - my) * 0.7) / mr;
    return smooth(-0.55, 0.95, p) * 0.9 + smooth(0.6, 1, d / mr) * 0.35;
  };
  const sky = (x: number, y: number): number => {
    const d = Math.hypot(x - 100, y - 100);
    const halo = Math.hypot(x - mx, y - my);
    return Math.min(1, 0.22 + 0.7 * smooth(30, 92, d) + 0.3 * smooth(75, 55, halo));
  };
  const skyB: string[][] = [[], [], [], [], []];
  hatch(200, 0, 3.4, 5, sky, skyB);
  const moonB: string[][] = [[], [], [], []];
  hatch(200, Math.PI / 4, 2.6, 4, shade, moonB);
  const crossB: string[][] = [[], [], []];
  hatch(200, -Math.PI / 4, 3.4, 4, (x, y) => (shade(x, y) > 0.55 ? shade(x, y) : 0), crossB);

  const craters = [
    [mx - 14, my - 12, 9],
    [mx + 12, my - 20, 5],
    [mx - 4, my + 14, 7],
    [mx + 20, my + 8, 6],
    [mx - 26, my + 6, 4],
  ]
    .map(([cx, cy, r]) => {
      if (cx === undefined || cy === undefined || r === undefined) return '';
      const a = `M${cx - r} ${cy}A${r} ${r * 0.8} 0 0 1 ${cx + r} ${cy}`;
      const b = `M${cx - r * 0.8} ${cy + r * 0.5}A${r * 0.9} ${r * 0.6} 0 0 0 ${cx + r * 0.8} ${cy + r * 0.5}`;
      return `<path d="${a}" stroke-width="0.9"/><path d="${b}" stroke-width="0.45"/>`;
    })
    .join('');

  let ticks = '';
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    const long = i % 5 === 0;
    const r1 = 94;
    const r2 = long ? 99.5 : 97;
    ticks += `M${(100 + Math.cos(a) * r1).toFixed(1)} ${(100 + Math.sin(a) * r1).toFixed(1)}L${(100 + Math.cos(a) * r2).toFixed(1)} ${(100 + Math.sin(a) * r2).toFixed(1)}`;
  }
  let stars = '';
  for (const [x, y, s] of [[44, 52, 3.2], [70, 34, 2], [150, 40, 2.6], [38, 128, 2], [64, 150, 3], [160, 150, 2.2]]) {
    stars += `M${x! - s!} ${y}H${x! + s!}M${x} ${y! - s!}V${y! + s!}`;
  }

  return (
    `<svg xmlns="${NS}" viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round">` +
    `<defs><clipPath id="${id}-sky"><circle cx="100" cy="100" r="91"/></clipPath>` +
    `<clipPath id="${id}-moon"><circle cx="${mx}" cy="${my}" r="${mr}"/></clipPath></defs>` +
    `<circle cx="100" cy="100" r="93" fill="var(--bs-paper, #f4eee0)" stroke-width="1.4"/>` +
    `<path d="${ticks}" stroke-width="0.6"/>` +
    `<g clip-path="url(#${id}-sky)">${strokes(skyB, 1.5)}` +
    `<circle cx="${mx}" cy="${my}" r="${mr + 5}" fill="var(--bs-paper, #f4eee0)" stroke="none"/>` +
    `<path d="${stars}" stroke-width="0.6"/></g>` +
    `<circle cx="${mx}" cy="${my}" r="${mr}" fill="var(--bs-paper, #f4eee0)" stroke-width="0.9"/>` +
    `<g clip-path="url(#${id}-moon)">${strokes(moonB, 1.3)}${strokes(crossB, 0.8)}${craters}</g>` +
    `<circle cx="100" cy="100" r="90.5" stroke-width="0.5"/></svg>`
  );
}
