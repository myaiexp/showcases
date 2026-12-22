// The Paris restaurant recipe's counting step in JS, on synthetic points
import { cellArea, cellToBoundary, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { seeded } from '@/random.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { cluster, gauss } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';
import { city, ll } from '../../shared/world.ts';

const KM_LAT = 111.32;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Synthetic data: made-up streets and restaurants, not Overture Maps. The counting is the recipe\'s step 2.' });
  const paris = city('Paris');
  const map = createMap(stage, { center: paris, km: stage.preview ? 5 : 6.5 });

  // Made-up streets: straight lines through the centre area. Restaurants sit along them, thickest near the middle.
  const rand = seeded(75);
  const kmLon = KM_LAT * Math.cos((paris[1] * Math.PI) / 180);
  const streets = Array.from({ length: 14 }, () => {
    const a = rand() * Math.PI;
    const centre: [number, number] = [paris[0] + ((rand() - 0.5) * 2.4) / kmLon, paris[1] + ((rand() - 0.5) * 2.4) / KM_LAT];
    return { centre, dx: Math.cos(a) / kmLon, dy: Math.sin(a) / KM_LAT };
  });
  const points: LonLat[] = [];
  for (let i = 0; i < 1900; i++) {
    const s = streets[Math.floor(rand() * streets.length)]!;
    const t = gauss(rand) * 1.1; // km along the street from its middle
    points.push(ll(s.centre[0] + s.dx * t + (gauss(rand) * 0.01) / kmLon, s.centre[1] + s.dy * t + (gauss(rand) * 0.01) / KM_LAT));
  }
  points.push(...cluster(rand, [paris[0] + 0.004, paris[1] + 0.002], 0.12, 120)); // a busy square
  for (let i = points.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [points[i], points[j]] = [points[j]!, points[i]!];
  }

  let res = 15;
  let seen = 0;
  let counts = new Map<bigint, number>();
  const rings = new Map<bigint, LonLat[]>();
  const count = (to: number): void => {
    for (; seen < to; seen++) {
      // SELECT a5_lonlat_to_cell(lon, lat, 15) AS a5, COUNT(*) ... GROUP BY a5
      const id = lonLatToCell(points[seen]!, res);
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  };
  const restart = (to: number): void => {
    counts = new Map();
    rings.clear();
    seen = 0;
    count(to);
  };

  // The recipe's tricolour ramp: white, then blue, then red at 14 restaurants and more.
  const ramp = (n: number): string => {
    const v = Math.min(n / 14, 1);
    const [r, g, b] = v < 0.5 ? [255 - 510 * v, 255 - 440 * v, 255 - 226 * v] : [510 * (v - 0.5), 70 - 70 * (v - 0.5) * 2, 142 - 284 * (v - 0.5)];
    return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(Math.max(0, b))})`;
  };

  map.render(() => {
    for (const s of streets) map.line([ll(s.centre[0] - s.dx * 3, s.centre[1] - s.dy * 3), ll(s.centre[0] + s.dx * 3, s.centre[1] + s.dy * 3)], { stroke: 'rgba(255,255,255,0.14)', width: 1 });
    const buckets = Array.from({ length: 15 }, () => [] as LonLat[][]);
    for (const [id, n] of counts) {
      if (!rings.has(id)) rings.set(id, cellToBoundary(id));
      buckets[Math.min(14, n)]!.push(rings.get(id)!);
    }
    buckets.forEach((rs, n) => n > 0 && map.cells(rs, { fill: ramp(n), stroke: 'rgba(10,15,25,0.3)', width: 0.4 }));
    const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5);
    stage.say(`${seen} synthetic restaurants in ${counts.size} cells; busiest cell: ${top[0]?.[1] ?? 0}`);
    stage.info(`lonLatToCell(restaurant, ${res}) per point; cellArea(${res}) = ${(cellArea(res) / 1e6).toFixed(3)} km²\nsynthetic restaurants, not real places\ntop cells: ${top.map(([id, n]) => `${n} @ 0x${id.toString(16).padStart(16, '0')}`).join('\n           ')}`);
  });

  stage.slider('Resolution', { min: 13, max: 17, step: 1, value: res, onInput: (v) => ((res = v), restart(seen), map.redraw()) });
  let hold = 0;
  stage.frame((_t, dt) => {
    if (seen >= points.length) {
      if (!stage.preview) return; // the full view keeps the finished map; cards start over
      hold += dt;
      if (hold > 3) ((hold = 0), restart(0));
      return;
    }
    count(Math.min(points.length, seen + Math.max(10, Math.round(dt * 450))));
    map.redraw();
  });
  return stage.dispose;
};

export default mount;
