// The sample valley: code-generated mountains and an elevation source for them
//
// The Giro3D docs load terrain from WMS, WMTS or GeoTIFF servers. Cards make no requests, so the
// gallery's terrain is a height function of map coordinates, served through the documented way to
// add a data source: a subclass of ImageSource (API docs § Extensibility) that answers each tile
// request with a float texture of heights. Examples about custom sources write their own.
import { FloatType } from 'three';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import ImageSource, { ImageResult, type GetImageOptions, type ImageResponse } from '@giro3d/giro3d/sources/ImageSource.js';
import TextureGenerator from '@giro3d/giro3d/utils/TextureGenerator.js';

/** Web Mercator, one of Giro3D's built-in projected systems: x and y in metres. */
export const CRS = CoordinateSystem.epsg3857;

/** The valley: 12 × 12 km around the origin of the CRS. */
export const VALLEY = new Extent(CRS, -6000, 6000, -6000, 6000);

/** Lowest and highest points the height function reaches, in metres. */
export const LAKE_LEVEL = 260;
export const PEAK = 2400;

function hash(ix: number, iy: number, seed: number): number {
  let h = (ix * 374761393 + iy * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Value noise in [0, 1]. */
export function noise(x: number, y: number, seed = 1): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const a = hash(ix, iy, seed);
  const b = hash(ix + 1, iy, seed);
  const c = hash(ix, iy + 1, seed);
  const d = hash(ix + 1, iy + 1, seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** Fractal noise in about [0, 1]. */
export function fbm(x: number, y: number, octaves = 6, seed = 1): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x, y, seed + i);
    norm += amp;
    x *= 2.03;
    y *= 2.03;
    amp *= 0.5;
  }
  return sum / norm;
}

/** Distance in metres from (x, y) to the river that winds south to north through the valley. */
export function riverDistance(x: number, y: number): number {
  const course = 900 * Math.sin(y / 1700) + 500 * Math.sin(y / 650 + 1);
  return Math.abs(x - course);
}

/** Ground height in metres at map coordinates (x, y), anywhere in the plane. */
export function heightAt(x: number, y: number): number {
  const u = x / 4000;
  const v = y / 4000;
  const ridges = 1 - Math.abs(2 * fbm(u * 1.3, v * 1.3, 5, 7) - 1);
  const hills = fbm(u, v, 6, 3);
  let h = 300 + 1500 * hills * hills + 900 * ridges * ridges * ridges;
  // The river cuts a valley floor that widens to the south, where it fills a lake.
  const valley = Math.min(1, riverDistance(x, y) / (900 + Math.max(0, -y) * 0.25));
  h = LAKE_LEVEL + (h - LAKE_LEVEL) * smooth(valley);
  return Math.min(PEAK, Math.max(LAKE_LEVEL, h));
}

/** Samples `fn` over `extent` into a `width × height` grid, north row first. */
export function sampleGrid(
  extent: Extent,
  width: number,
  height: number,
  fn: (x: number, y: number) => number,
): Float32Array {
  const data = new Float32Array(width * height);
  const dx = (extent.east - extent.west) / width;
  const dy = (extent.north - extent.south) / height;
  for (let row = 0; row < height; row++) {
    const y = extent.north - (row + 0.5) * dy;
    for (let col = 0; col < width; col++) data[row * width + col] = fn(extent.west + (col + 0.5) * dx, y);
  }
  return data;
}

/** An elevation source that computes each requested tile from a height function. */
export class HeightFunctionSource extends ImageSource {
  private readonly extent: Extent;
  private readonly fn: (x: number, y: number) => number;

  constructor(extent: Extent = VALLEY, fn: (x: number, y: number) => number = heightAt) {
    // Heights are floats, rows run north to south, and tiles are ready at once.
    super({ is8bit: false, flipY: true, synchronous: true });
    this.extent = extent;
    this.fn = fn;
  }

  getCrs(): CoordinateSystem {
    return this.extent.crs;
  }

  getExtent(): Extent {
    return this.extent;
  }

  getImages(options: GetImageOptions): ImageResponse[] {
    const { id, extent, width, height } = options;
    const request = (): ImageResult => {
      const data = sampleGrid(extent, width, height, this.fn);
      const { texture, min, max } = TextureGenerator.createDataTexture({ width, height }, FloatType, data);
      return new ImageResult({ id, texture, extent, min, max });
    };
    return [{ id, request }];
  }
}
