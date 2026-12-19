// Mercator, Equal Earth and orthographic fitted to a box, and one mutator projection that morphs between them
import * as d3 from 'd3';
import type { LonLat } from './move.ts';

export type Kind = 'mercator' | 'equalEarth' | 'orthographic';
export const KINDS: Kind[] = ['mercator', 'equalEarth', 'orthographic'];

/** Each map's own view (d3 rotation angles): Greenwich-ish for the flat maps, tilted north for the globe. */
export const ROTATION: Record<Kind, [number, number]> = {
  mercator: [-10, 0],
  equalEarth: [-10, 0],
  orthographic: [-10, -20],
};

/** Mercator is cut at this latitude, which is also where the clamp keeps the poles finite. */
export const MAX_LAT = 84;
/** The southern edge of the land Mercator frames (southern South America, New Zealand). */
export const MIN_LAT = -58;
const PAD = 8;
const DEG = 180 / Math.PI;
type Extent = [[number, number], [number, number]];
type Raw = d3.GeoRawProjection;
type Mutate = (a: Kind, b: Kind, t: number) => d3.GeoProjection;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Where the camera looks on each map (the negated rotation). */
export const viewCentre = (kind: Kind): LonLat => [-ROTATION[kind][0], -ROTATION[kind][1]];

export interface Projector {
  /** The mutator projection: draw with it. Call `fit` first. */
  readonly projection: d3.GeoProjection;
  /** Re-fits all three maps to a box of this size. */
  fit(width: number, height: number): void;
  /** Frames the projection between maps `a` and `b` (weight t); a === b is the map at rest. */
  set(a: Kind, b: Kind, t: number): void;
  /** The place under a pixel on a map at rest, or null off the map. */
  invert(kind: Kind, point: [number, number]): LonLat | null;
}

export function createProjector(): Projector {
  // Each map with rotation [0, 0], so that it takes coordinates in its own frame.
  let base = {} as Record<Kind, d3.GeoProjection>;
  let rect: Extent = [[0, 0], [1, 1]];
  let projection: d3.GeoProjection | null = null;

  const pixel = (kind: Kind, p: LonLat): [number, number] => {
    const q = base[kind](kind === 'mercator' ? [p[0], Math.max(-MAX_LAT, Math.min(MAX_LAT, p[1]))] : p);
    return q ?? [NaN, NaN];
  };

  let current: Raw | null = null;
  // The raw projection for a morph from `a` to `b`. Its input is in the frame of the interpolated
  // rotation, so it is turned back to lon/lat and into each map's own frame, then the two pixel
  // positions are blended. Pixels out, with scale 1 on the projection.
  const factory = (a: Kind, b: Kind, t: number): Raw => (current = build(a, b, t));
  const build = (a: Kind, b: Kind, t: number): Raw => {
    if (a === b) return ((lam: number, phi: number) => {
      const q = pixel(a, [lam * DEG, phi * DEG]);
      return [q[0], -q[1]];
    }) as Raw;
    const here = d3.geoRotation(rotationAt(a, b, t));
    const rotA = d3.geoRotation(ROTATION[a]);
    const rotB = d3.geoRotation(ROTATION[b]);
    return ((lam: number, phi: number) => {
      const lonlat = here.invert([lam * DEG, phi * DEG]);
      const qa = pixel(a, rotA(lonlat));
      const qb = pixel(b, rotB(lonlat));
      return [lerp(qa[0], qb[0], t), -lerp(qa[1], qb[1], t)];
    }) as Raw;
  };
  const mutate = d3.geoProjectionMutator(factory as unknown as Parameters<typeof d3.geoProjectionMutator>[0]) as unknown as Mutate;

  // d3 shifts every projection so that its centre (0, 0) lands on `translate`: give it the raw pixel
  // of that point (y is flipped inside d3), and the raw's pixels come out unchanged.
  const anchor = (p: d3.GeoProjection): void => {
    const [cx, cy] = current?.(0, 0) ?? [0, 0];
    p.translate([cx, -cy]);
  };

  const rotationAt = (a: Kind, b: Kind, t: number): [number, number] => [
    lerp(ROTATION[a][0], ROTATION[b][0], t),
    lerp(ROTATION[a][1], ROTATION[b][1], t),
  ];

  return {
    get projection() {
      if (!projection) throw new Error('fit the projector before drawing');
      return projection;
    },
    fit(width, height) {
      const box: Extent = [[PAD, PAD], [Math.max(PAD + 1, width - PAD), Math.max(PAD + 1, height - PAD)]];
      // Mercator by hand: the world is 2π wide in unit scale, so the width sets the scale and fills the
      // box. A short box centres the land (MIN_LAT..MAX_LAT) and crops it; a tall one is below.
      const yOf = (lat: number): number => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
      const yTop = yOf(MAX_LAT);
      const k = (box[1][0] - box[0][0]) / (2 * Math.PI);
      // Nothing exists above MAX_LAT, so a box taller than the land band pins MAX_LAT to the top and
      // shows more of the south; a shorter one centres the band and crops it.
      const bandH = (yTop - yOf(MIN_LAT)) * k;
      const ty = bandH <= box[1][1] - box[0][1] ? box[0][1] + yTop * k : height / 2 + ((yTop + yOf(MIN_LAT)) / 2) * k;
      const mercator = d3.geoMercator().rotate([0, 0]).scale(k).translate([width / 2, ty]);
      const sphere = { type: 'Sphere' } as const;
      base = {
        mercator,
        equalEarth: d3.geoEqualEarth().rotate([0, 0]).fitExtent(box, sphere),
        orthographic: d3.geoOrthographic().rotate([0, 0]).fitExtent(box, sphere),
      };
      rect = [[width / 2 - Math.PI * k, Math.max(0, ty - yTop * k)], [width / 2 + Math.PI * k, Math.min(height, ty + yTop * k)]];
      if (!projection) {
        projection = mutate('mercator', 'mercator', 0);
        projection.scale(1).center([0, 0]);
        anchor(projection);
      }
    },
    set(a, b, t) {
      if (!projection) throw new Error('fit the projector before drawing');
      mutate(a, b, t);
      projection.rotate(rotationAt(a, b, t));
      anchor(projection);
      const rest = a === b;
      projection.clipAngle(rest && a === 'orthographic' ? 90 : null);
      projection.clipExtent(rest && a === 'mercator' ? rect : null);
    },
    invert(kind, point) {
      let [x, y] = point;
      if (kind === 'mercator') {
        x = Math.max(rect[0][0], Math.min(rect[1][0], x));
        y = Math.max(rect[0][1], Math.min(rect[1][1], y));
      }
      const q = base[kind].invert?.([x, y]);
      if (!q || !Number.isFinite(q[0]) || !Number.isFinite(q[1]) || Math.abs(q[1]) > 90) return null;
      // Off the map's edge the inverse still answers: only a point that projects back to the pixel is on it.
      const back = base[kind]([q[0], q[1]]);
      if (!back || Math.hypot(back[0] - x, back[1] - y) > 1) return null;
      const g = d3.geoRotation(ROTATION[kind]).invert([q[0], q[1]]);
      return Number.isFinite(g[0]) ? [g[0], g[1]] : null;
    },
  };
}
