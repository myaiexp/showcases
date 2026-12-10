// Sample town: a street grid, building footprints with heights, landmarks and a painted ground, made in code
//
// The vector examples feed these OpenLayers features to FeatureCollection or a StaticFeatureSource;
// the examples themselves write the entities, styles and options.
import Feature from 'ol/Feature';
import { LineString, Point, Polygon } from 'ol/geom';
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import type Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import { CRS } from './terrain.ts';

/** The town: 1 km square around the origin of the CRS (metres). */
export const TOWN = new Extent(CRS, -500, 500, -500, 500);

const BLOCK = 160; // block pitch, metres
const STREET = 26; // street width

function rand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export type Kind = 'house' | 'office' | 'tower' | 'park';

/** Building footprints (Polygon features with `height`, `kind` and `name` properties). */
export function makeBuildings(seed = 5): Feature<Polygon>[] {
  const rnd = rand(seed);
  const out: Feature<Polygon>[] = [];
  for (let i = -3; i < 3; i++) {
    for (let j = -3; j < 3; j++) {
      const x0 = i * BLOCK + STREET / 2;
      const y0 = j * BLOCK + STREET / 2;
      const size = BLOCK - STREET;
      const centre = 1 - Math.hypot(i + 0.5, j + 0.5) / 4.3; // taller near the middle
      if (rnd() < 0.1) {
        out.push(footprint(x0, y0, size, size, 0, 'park', `Park ${i + 3}${j + 3}`));
        continue;
      }
      const splits = rnd() < 0.5 ? 2 : 3;
      const w = size / splits;
      for (let a = 0; a < splits; a++) {
        for (let b = 0; b < splits; b++) {
          const kind: Kind = centre > 0.55 && rnd() < 0.45 ? 'tower' : centre > 0.3 ? 'office' : 'house';
          const height = kind === 'tower' ? 55 + rnd() * 70 : kind === 'office' ? 18 + rnd() * 26 : 7 + rnd() * 8;
          const inset = 4 + rnd() * 3;
          out.push(
            footprint(x0 + a * w + inset, y0 + b * w + inset, w - inset * 2, w - inset * 2, height, kind, `B${out.length + 1}`),
          );
        }
      }
    }
  }
  return out;
}

function footprint(x: number, y: number, w: number, h: number, height: number, kind: Kind, name: string): Feature<Polygon> {
  const f = new Feature(new Polygon([[[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]]));
  f.setProperties({ height, kind, name });
  return f;
}

/** The streets: straight LineStrings along the grid plus one diagonal avenue (`name`, `main`). */
export function makeStreets(): Feature<LineString>[] {
  const out: Feature<LineString>[] = [];
  for (let k = -3; k <= 3; k++) {
    const at = k * BLOCK;
    const a = new Feature(new LineString([[at, -490], [at, 490]]));
    a.setProperties({ name: `Avenue ${k + 4}`, main: k === 0 });
    const b = new Feature(new LineString([[-490, at], [490, at]]));
    b.setProperties({ name: `Street ${k + 4}`, main: k === 0 });
    out.push(a, b);
  }
  return out;
}

/** A looping bus route, as one closed-ish LineString (`name`). */
export function makeRoute(): Feature<LineString> {
  const pts: [number, number][] = [];
  for (let k = 0; k <= 48; k++) {
    const t = (k / 48) * Math.PI * 2;
    pts.push([Math.cos(t) * (310 + 60 * Math.cos(3 * t)), Math.sin(t) * (230 + 50 * Math.sin(2 * t))]);
  }
  const f = new Feature(new LineString(pts));
  f.setProperties({ name: 'Line 7' });
  return f;
}

/** Landmarks: Point features (`name`, `kind`). */
export function makeLandmarks(): Feature<Point>[] {
  const spots: [string, string, number, number][] = [
    ['Station', 'transport', -160, -160],
    ['Town hall', 'civic', 0, 0],
    ['Market', 'civic', 160, -80],
    ['Library', 'civic', -240, 160],
    ['Clinic', 'health', 240, 220],
    ['Harbour', 'transport', 400, -300],
  ];
  return spots.map(([name, kind, x, y]) => {
    const f = new Feature(new Point([x, y]));
    f.setProperties({ name, kind });
    return f;
  });
}

/** A canvas covering TOWN: lawns, a street grid and block outlines, north at the top. */
export function paintTown(size = 1024): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  const k = size / (TOWN.east - TOWN.west);
  const px = (x: number): number => (x - TOWN.west) * k;
  const py = (y: number): number => (TOWN.north - y) * k;
  g.fillStyle = '#8aa270';
  g.fillRect(0, 0, size, size);
  g.strokeStyle = '#3d4249';
  g.lineWidth = STREET * k;
  g.beginPath();
  for (let n = -3; n <= 3; n++) {
    g.moveTo(px(n * BLOCK), 0);
    g.lineTo(px(n * BLOCK), size);
    g.moveTo(0, py(n * BLOCK));
    g.lineTo(size, py(n * BLOCK));
  }
  g.stroke();
  g.strokeStyle = '#d9d3a6';
  g.lineWidth = Math.max(1, 1.5 * k);
  g.setLineDash([8 * k, 8 * k]);
  g.beginPath();
  for (let n = -3; n <= 3; n++) {
    g.moveTo(px(n * BLOCK), 0);
    g.lineTo(px(n * BLOCK), size);
    g.moveTo(0, py(n * BLOCK));
    g.lineTo(size, py(n * BLOCK));
  }
  g.stroke();
  return canvas;
}

/** Adds a flat Map of the town's painted ground to `instance` (sample data for the vector examples). */
export function addTownGround(instance: Instance, size = 1024): Map {
  const map = new Map({ extent: TOWN, backgroundColor: '#8aa270' });
  void instance.add(map);
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: paintTown(size), extent: TOWN }) }));
  return map;
}

/** A camera start for `stage.orbit`, looking at the town from the south. */
export const TOWN_VIEW: { position: [number, number, number]; target: [number, number, number] } = {
  position: [-380, -980, 640],
  target: [0, 0, 20],
};
