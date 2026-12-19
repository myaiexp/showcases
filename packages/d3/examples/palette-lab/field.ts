// Palette Lab model: a smooth made-up field (latitude plus noise)
import * as d3 from 'd3';

/** One value in [0, 1] per [lon, lat] centroid: sin(latitude), a slow wave and seeded noise, min-max scaled. */
export function madeUpField(centroids: readonly (readonly [number, number])[], seed = 11): number[] {
  const noise = d3.randomNormal.source(d3.randomLcg(seed))(0, 0.3);
  const rad = Math.PI / 180;
  const raw = centroids.map(([lon, lat]) => Math.sin(lat * rad) + 0.25 * Math.sin(lon * rad * 3) + noise());
  const [lo, hi] = d3.extent(raw);
  if (lo === undefined || hi === undefined || hi === lo) return raw.map(() => 0.5);
  return raw.map((v) => (v - lo) / (hi - lo));
}
