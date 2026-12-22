// Seeded points counted per cell: with equal areas, count is density
import { cellArea, cellToBoundary, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { seeded } from '@/random.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { cluster } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';
import { CITIES } from '../../shared/world.ts';

const SIZES = { London: 4200, Paris: 3000, Berlin: 1800, Madrid: 1500, Rome: 1000 } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Points arrive one batch at a time and loop. Change the resolution to re-count.' });
  const map = createMap(stage, { center: [5, 47], km: stage.preview ? 2600 : 2800 });

  // Synthetic data: Gaussian clouds around each city, shuffled so every city fills in at once.
  const rand = seeded(11);
  const points: LonLat[] = Object.entries(SIZES).flatMap(([name, n]) => cluster(rand, CITIES[name as keyof typeof SIZES], 38, n));
  for (let i = points.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [points[i], points[j]] = [points[j]!, points[i]!];
  }

  let res = stage.preview ? 6 : 7;
  let arrived = 0;
  let counts = new Map<bigint, number>();
  const rings = new Map<bigint, LonLat[]>();
  let latest: LonLat[] = [];

  const add = (upTo: number): void => {
    for (; arrived < upTo; arrived++) {
      // The point-to-cell step is the whole analysis: every cell has the same area, so this count is a density.
      const id = lonLatToCell(points[arrived]!, res);
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  };
  const restart = (n: number): void => {
    counts = new Map();
    rings.clear();
    arrived = 0;
    add(n);
  };

  map.render(() => {
    let max = 1;
    for (const c of counts.values()) max = Math.max(max, c);
    const levels: LonLat[][][] = Array.from({ length: 10 }, () => []);
    for (const [id, c] of counts) {
      if (!rings.has(id)) rings.set(id, cellToBoundary(id));
      levels[Math.min(9, Math.floor(Math.sqrt(c / max) * 10))]!.push(rings.get(id)!);
    }
    levels.forEach((rs, i) => {
      const t = i / 9;
      map.cells(rs, { fill: `hsla(${55 - t * 55}, ${60 + t * 40}%, ${28 + t * 32}%, ${0.55 + t * 0.4})`, stroke: 'rgba(10,15,25,0.35)', width: 0.4 });
    });
    for (const p of latest) map.dot(p, 1.2, 'rgba(255,255,255,0.8)');
    const top = [...counts.values()].sort((a, b) => b - a)[0] ?? 0;
    const km2 = cellArea(res) / 1e6;
    stage.say(`${arrived} points in ${counts.size} cells; busiest cell ${top} points = ${(top / km2).toFixed(2)} per km²`);
    stage.info(`lonLatToCell(point, ${res}) per point, counted in a Map\ncellArea(${res}) = ${km2.toFixed(0)} km² for every cell,\nso count ÷ ${km2.toFixed(0)} km² is the density: no normalising step\nbusiest cell: ${top} points`);
  });

  let hold: (() => void) | null = null;
  stage.slider('Resolution', { min: 5, max: 9, step: 1, value: res, onInput: (v) => ((res = v), restart(arrived), map.redraw()) });
  stage.frame((_t, dt) => {
    const batch = Math.max(8, Math.round(dt * (stage.preview ? 1800 : 2200)));
    if (arrived >= points.length) {
      // Hold the finished map for a moment, then start over.
      if (!hold) hold = stage.after(2500, () => { hold = null; latest = []; restart(0); });
      return;
    }
    const from = arrived;
    add(Math.min(points.length, arrived + batch));
    latest = points.slice(Math.max(from, arrived - 60), arrived);
    map.redraw();
  });
  return stage.dispose;
};

export default mount;
