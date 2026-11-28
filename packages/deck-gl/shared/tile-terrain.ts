// Terrain tile route: Mapbox-encoded height PNGs and shaded surface PNGs
import { heightAt, TERRAIN_BOUNDS } from './geo-layers-art.ts';
import { pngFromPixels, tileLat, tileLng, type Reply } from './tile-server.ts';

/**
 * The land behind https://tiles.example/terrain/elevation/{z}/{x}/{y}.png: the massif of
 * geo-layers-art.ts (about 55 km across, peaks to 2400 m), sampled at the longitude and
 * latitude of each tile pixel. Outside the massif the height is 0.
 */
export function terrainHeight(lng: number, lat: number): number {
  const [west, south, east, north] = TERRAIN_BOUNDS;
  return heightAt((lng - west) / (east - west), (lat - south) / (north - south));
}

/** Pixels per side: the heights are 256, the surface picture 512 so it stays sharp. */
const HEIGHT_SIZE = 256;
const SURFACE_SIZE = 512;

/** Hypsometric stops: green lowlands, brown slopes, grey rock, snow. */
const STOPS: [number, [number, number, number]][] = [
  [0, [52, 110, 70]],
  [500, [96, 140, 78]],
  [1000, [150, 128, 90]],
  [1700, [140, 130, 125]],
  [2500, [235, 238, 245]],
];

export function tint(h: number): [number, number, number] {
  let k = 1;
  while (k < STOPS.length - 1 && h > STOPS[k]![0]) k++;
  const [h0, c0] = STOPS[k - 1]!;
  const [h1, c1] = STOPS[k]!;
  const t = Math.min(1, Math.max(0, (h - h0) / (h1 - h0)));
  return [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t];
}

/** Heights of a tile on a (SIZE + 2) square grid: one pixel of margin on each side for shading. */
function heightGrid(x: number, y: number, z: number, margin: number, size: number): Float32Array {
  const n = size + margin * 2;
  const grid = new Float32Array(n * n);
  for (let py = 0; py < n; py++) {
    const lat = tileLat(y + (py - margin + 0.5) / size, z);
    for (let px = 0; px < n; px++) {
      grid[py * n + px] = terrainHeight(tileLng(x + (px - margin + 0.5) / size, z), lat);
    }
  }
  return grid;
}

/** Mapbox terrain encoding: height = -10000 + (R * 65536 + G * 256 + B) * 0.1. */
async function elevationPng(x: number, y: number, z: number): Promise<Blob> {
  const grid = heightGrid(x, y, z, 0, HEIGHT_SIZE);
  const rgba = new Uint8ClampedArray(HEIGHT_SIZE * HEIGHT_SIZE * 4);
  for (let i = 0; i < HEIGHT_SIZE * HEIGHT_SIZE; i++) {
    const code = Math.round((grid[i]! + 10000) / 0.1);
    rgba[i * 4] = Math.floor(code / 65536) % 256;
    rgba[i * 4 + 1] = Math.floor(code / 256) % 256;
    rgba[i * 4 + 2] = code % 256;
    rgba[i * 4 + 3] = 255;
  }
  return pngFromPixels(HEIGHT_SIZE, HEIGHT_SIZE, rgba);
}

/** The surface texture: hypsometric tint, shaded by a light from the north-west. */
async function surfacePng(x: number, y: number, z: number): Promise<Blob> {
  const n = SURFACE_SIZE + 2;
  const grid = heightGrid(x, y, z, 1, SURFACE_SIZE);
  // Metres per pixel at this tile's latitude: the slope needs it to shade realistically.
  const midLat = tileLat(y + 0.5, z);
  const metresPerPixel = (40075016 * Math.cos((midLat * Math.PI) / 180)) / (2 ** z * SURFACE_SIZE);
  const rgba = new Uint8ClampedArray(SURFACE_SIZE * SURFACE_SIZE * 4);
  for (let py = 0; py < SURFACE_SIZE; py++) {
    for (let px = 0; px < SURFACE_SIZE; px++) {
      const at = (py + 1) * n + px + 1;
      const h = grid[at]!;
      const dx = (grid[at + 1]! - grid[at - 1]!) / (2 * metresPerPixel);
      const dy = (grid[at + n]! - grid[at - n]!) / (2 * metresPerPixel);
      // Normal (-dx, dy, 1) in east, north, up (pixel rows run south); light from the north-west.
      const lit = (0.5 * dx + 0.5 * dy + 0.7) / Math.hypot(dx, dy, 1);
      const shade = Math.max(0.4, Math.min(1.3, (lit / 0.7) * 0.9));
      const [r, g, b] = tint(h);
      const o = (py * SURFACE_SIZE + px) * 4;
      rgba[o] = r * shade;
      rgba[o + 1] = g * shade;
      rgba[o + 2] = b * shade;
      rgba[o + 3] = 255;
    }
  }
  return pngFromPixels(SURFACE_SIZE, SURFACE_SIZE, rgba);
}

/** `/terrain/elevation/{z}/{x}/{y}.png` and `/terrain/surface/{z}/{x}/{y}.png`. */
export async function serveTerrain(path: string[]): Promise<Reply | null> {
  const [kind, zs, xs, file] = path;
  const m = /^(\d+)\.png$/.exec(file ?? '');
  const [z, x, y] = [Number(zs), Number(xs), Number(m?.[1])];
  if (path.length !== 4 || !m || ![z, x, y].every(Number.isInteger) || z < 0 || z > 18 || x < 0 || y < 0 || x >= 2 ** z || y >= 2 ** z) return null;
  if (kind === 'elevation') return { body: await elevationPng(x, y, z), type: 'image/png' };
  if (kind === 'surface') return { body: await surfacePng(x, y, z), type: 'image/png' };
  return null;
}
