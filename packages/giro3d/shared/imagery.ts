// The sample valley's aerial picture, painted in code
import { LAKE_LEVEL, VALLEY, fbm, heightAt, riverDistance } from './terrain.ts';

type Rgb = [number, number, number];

const WATER: Rgb = [38, 82, 112];
const MEADOW: Rgb = [116, 142, 74];
const FOREST: Rgb = [46, 78, 44];
const ROCK: Rgb = [128, 120, 110];
const SNOW: Rgb = [236, 240, 244];

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  const k = Math.min(1, Math.max(0, t));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

/** Ground colour at map coordinates (x, y) of the valley. */
export function groundColor(x: number, y: number): Rgb {
  const h = heightAt(x, y);
  if (h <= LAKE_LEVEL + 1 || riverDistance(x, y) < 22) return WATER;
  const grain = fbm(x / 180, y / 180, 4, 11);
  const step = 30;
  const slope = Math.hypot(heightAt(x + step, y) - h, heightAt(x, y + step) - h) / step;
  let c = mix(MEADOW, FOREST, (h - 420) / 260 + (grain - 0.5) * 1.6);
  c = mix(c, ROCK, (h - 1500) / 300 + slope * 1.4 - 0.5);
  c = mix(c, SNOW, (h - 1950) / 160 + (grain - 0.5) * 1.2 - slope * 0.6);
  const shade = 0.88 + grain * 0.24;
  return [c[0] * shade, c[1] * shade, c[2] * shade];
}

/** A `size × size` canvas covering VALLEY, north at the top. */
export function paintValley(size = 1024): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const w = VALLEY.east - VALLEY.west;
  const h = VALLEY.north - VALLEY.south;
  for (let row = 0; row < size; row++) {
    const y = VALLEY.north - ((row + 0.5) / size) * h;
    for (let col = 0; col < size; col++) {
      const [r, g, b] = groundColor(VALLEY.west + ((col + 0.5) / size) * w, y);
      const i = (row * size + col) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}
