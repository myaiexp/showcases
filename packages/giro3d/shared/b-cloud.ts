// Sample lidar survey: a patch of the valley scanned into points (ground, trees, farm houses), made in code
//
// Examples about point clouds feed this to a StaticPointCloudSource (an in-memory source from the
// API docs); the examples themselves write the PointCloud, the colouring and the options.
import { Box3, BufferAttribute, Color, Float32BufferAttribute, IntType, Uint16BufferAttribute, Uint8BufferAttribute, Vector3 } from 'three';
import StaticPointCloudSource from '@giro3d/giro3d/sources/StaticPointCloudSource.js';
import type { PointCloudAttribute } from '@giro3d/giro3d/sources/PointCloudSource.js';
import { fbm, heightAt, noise } from './terrain.ts';
import { groundColor } from './imagery.ts';

/** Where the survey lies: a 1 km square on the valley floor, west of the river. */
export const SURVEY = { cx: -1500, cy: -1700, size: 1000 };

export const ATTRIBUTES: PointCloudAttribute[] = [
  { name: 'Color', dimension: 3, interpretation: 'color', type: 'unsigned', size: 1 },
  { name: 'Classification', dimension: 1, interpretation: 'classification', type: 'unsigned', size: 1, min: 0, max: 18 },
  { name: 'Intensity', dimension: 1, interpretation: 'unknown', type: 'unsigned', size: 2, min: 0, max: 65535 },
];

/** ASPRS classes used by the survey. */
export const GROUND = 2;
export const VEGETATION = 5;
export const BUILDING = 6;
export const WATER = 9;

function rand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface CloudOptions {
  /** Ground points on the square (default 120,000). */
  ground?: number;
  /** Trees (default 260), 30 points each. */
  trees?: number;
  /** Farm houses (default 14). */
  houses?: number;
  seed?: number;
  /** Centre of the square (default SURVEY's). */
  center?: [number, number];
}

export interface Cloud {
  source: StaticPointCloudSource;
  count: number;
  bounds: Box3;
  /** Ground height at the centre of the survey. */
  floor: number;
}

/** Scans the survey: ground, trees and houses, with Color, Classification and Intensity. */
export function makeCloud(o: CloudOptions = {}): Cloud {
  const rnd = rand(o.seed ?? 7);
  const [cx, cy] = o.center ?? [SURVEY.cx, SURVEY.cy];
  const half = SURVEY.size / 2;
  const xs: number[] = [];
  const ys: number[] = [];
  const zs: number[] = [];
  const rgb: number[] = [];
  const cls: number[] = [];
  const inten: number[] = [];
  const push = (x: number, y: number, z: number, c: [number, number, number], k: number, i: number): void => {
    xs.push(x);
    ys.push(y);
    zs.push(z);
    rgb.push(c[0], c[1], c[2]);
    cls.push(k);
    inten.push(Math.min(65535, Math.max(0, i)));
  };
  const ground = o.ground ?? 120_000;
  for (let n = 0; n < ground; n++) {
    const x = cx + (rnd() - 0.5) * SURVEY.size;
    const y = cy + (rnd() - 0.5) * SURVEY.size;
    const z = heightAt(x, y);
    const c = groundColor(x, y);
    const wet = c[2] > c[0] + 20;
    push(x, y, z, c, wet ? WATER : GROUND, 12000 + fbm(x / 60, y / 60, 3, 5) * 40000);
  }
  const trees = o.trees ?? 260;
  for (let t = 0; t < trees; t++) {
    const x = cx + (rnd() - 0.5) * SURVEY.size * 0.96;
    const y = cy + (rnd() - 0.5) * SURVEY.size * 0.96;
    if (noise(x / 150, y / 150, 3) < 0.45) continue;
    const base = heightAt(x, y);
    const h = 9 + rnd() * 9;
    const r = 3 + rnd() * 2.5;
    for (let p = 0; p < 30; p++) {
      const u = rnd();
      const a = rnd() * Math.PI * 2;
      const rr = r * (1 - u) * Math.sqrt(rnd());
      const g = 70 + rnd() * 70;
      push(x + Math.cos(a) * rr, y + Math.sin(a) * rr, base + 2 + u * h, [30 + rnd() * 30, g, 36], VEGETATION, 20000 + rnd() * 20000);
    }
  }
  const houses = o.houses ?? 14;
  for (let k = 0; k < houses; k++) {
    const x = cx + (rnd() - 0.5) * SURVEY.size * 0.8;
    const y = cy + (rnd() - 0.5) * SURVEY.size * 0.8;
    const base = heightAt(x, y);
    const w = 10 + rnd() * 8;
    const d = 8 + rnd() * 6;
    const wall = 6 + rnd() * 3;
    for (let p = 0; p < 220; p++) {
      const side = Math.floor(rnd() * 4);
      const z = base + rnd() * wall;
      const along = rnd();
      const px = side < 2 ? x + (along - 0.5) * w : x + (side === 2 ? -w / 2 : w / 2);
      const py = side < 2 ? y + (side === 0 ? -d / 2 : d / 2) : y + (along - 0.5) * d;
      push(px, py, z, [212, 200, 176], BUILDING, 42000 + rnd() * 8000);
    }
    for (let p = 0; p < 260; p++) {
      const px = x + (rnd() - 0.5) * w;
      const py = y + (rnd() - 0.5) * d;
      const ridge = 1 - Math.abs(py - y) / (d / 2);
      push(px, py, base + wall + ridge * 3, [150, 62 + rnd() * 20, 48], BUILDING, 52000 + rnd() * 6000);
    }
  }

  const count = xs.length;
  const bounds = new Box3(
    new Vector3(cx - half, cy - half, 0),
    new Vector3(cx + half, cy + half, 2400),
  );
  const origin = bounds.getCenter(new Vector3());
  const position = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    position[i * 3] = xs[i]! - origin.x;
    position[i * 3 + 1] = ys[i]! - origin.y;
    position[i * 3 + 2] = zs[i]! - origin.z;
  }
  const attributes: { attribute: PointCloudAttribute; data: BufferAttribute }[] = [
    { attribute: ATTRIBUTES[0]!, data: new Uint8BufferAttribute(Uint8Array.from(rgb), 3, true) },
    { attribute: ATTRIBUTES[1]!, data: new Uint8BufferAttribute(Uint8Array.from(cls), 1) },
    { attribute: ATTRIBUTES[2]!, data: new Uint16BufferAttribute(Uint16Array.from(inten), 1) },
  ];
  // Integer attributes (classes, intensity) are read as integers by the point shader, which needs
  // the attribute to say so.
  for (const a of attributes) if (a.attribute.interpretation !== 'color') a.data.gpuType = IntType;
  const source = new StaticPointCloudSource({
    bounds,
    origin,
    positions: new Float32BufferAttribute(position, 3),
    attributes,
    spacing: 4,
  });
  return { source, count, bounds, floor: heightAt(cx, cy) };
}

/** A camera start (for `stage.orbit`) looking at the middle of a survey from the south. */
export function surveyView(floor: number, near = 1): { position: [number, number, number]; target: [number, number, number] } {
  return {
    position: [SURVEY.cx - 200 * near, SURVEY.cy - 560 * near, floor + 330 * near],
    target: [SURVEY.cx, SURVEY.cy, floor + 10],
  };
}

/** A colour ramp of `n` colours between the given stops (any CSS colours), for ColorMap. */
export function ramp(stops: string[], n = 64): Color[] {
  const cs = stops.map((s) => new Color(s));
  return Array.from({ length: n }, (_, i) => {
    const t = (i / (n - 1)) * (cs.length - 1);
    const k = Math.min(cs.length - 2, Math.floor(t));
    return cs[k]!.clone().lerp(cs[k + 1]!, t - k);
  });
}
