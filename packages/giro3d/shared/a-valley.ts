// Map sample data: cached aerial picture, colour ramps, overlay canvases, views
//
// Nothing here is a Giro3D feature: it only makes pictures and colours for the examples to feed
// into the layers, sources and colour maps they are about.
import { Color } from 'three';
import { LAKE_LEVEL, PEAK, VALLEY, heightAt } from './terrain.ts';
import { paintValley } from './imagery.ts';

type Xyz = [number, number, number];

const cache = new Map<number, HTMLCanvasElement>();

/** The painted aerial picture of VALLEY, made once per size and shared by every example. */
export function aerial(preview: boolean): HTMLCanvasElement {
  const size = preview ? 384 : 768;
  let canvas = cache.get(size);
  if (!canvas) {
    canvas = paintValley(size);
    cache.set(size, canvas);
  }
  return canvas;
}

/** Camera presets over VALLEY (map CRS metres). */
export const VIEW: { oblique: { position: Xyz; target: Xyz }; steep: { position: Xyz; target: Xyz }; top: { position: Xyz; target: Xyz }; low: { position: Xyz; target: Xyz } } = {
  oblique: { position: [-2600, -9800, 5200], target: [0, -500, 900] },
  steep: { position: [-1200, -6500, 9500], target: [0, -300, 700] },
  top: { position: [0, -1500, 16500], target: [0, 0, 0] },
  low: { position: [-5200, -7800, 2600], target: [0, 600, 800] },
};

/** A colour ramp with `steps` colours blended between the given stops (any CSS colours). */
export function ramp(stops: string[], steps = 256): Color[] {
  const colors = stops.map((s) => new Color(s));
  const out: Color[] = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / (steps - 1)) * (colors.length - 1);
    const k = Math.min(colors.length - 2, Math.floor(t));
    out.push(at(colors, k).clone().lerp(at(colors, k + 1), t - k));
  }
  return out;
}

export const RAMPS = {
  hypsometric: ['#1d5a4a', '#5c9a52', '#c9c46a', '#a47a4d', '#7d6556', '#f4f4f4'],
  spectral: ['#2b3a8c', '#2f9fd0', '#4cc27a', '#f2e04a', '#f08a3a', '#c4252d'],
  heat: ['#0c0c24', '#6b1f7a', '#d4416a', '#fb9a4a', '#fff2b0'],
  gray: ['#000000', '#ffffff'],
  slope: ['#e8f4e0', '#b7d98a', '#f1d34c', '#e2782c', '#8e1b1b'],
};

/** Four compass colours that meet again at the start, for aspect maps. */
export const COMPASS_RAMP = ramp(['#d94a4a', '#e9c84a', '#4aa8d9', '#6a4ad9', '#d94a4a']);

export type OverlayKind = 'grid' | 'hatch' | 'rings' | 'dots' | 'stripes';

/**
 * A transparent canvas covering VALLEY with a pattern in `color`: a map grid, diagonal hatching,
 * concentric rings, a field of dots or horizontal stripes. Meant to be stacked over the aerial picture.
 */
export function overlay(kind: OverlayKind, color = '#ffd23a', size = 512): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = Math.max(2, size / 128);
  const n = 8;
  if (kind === 'grid') {
    for (let i = 0; i <= n; i++) {
      const p = (i / n) * size;
      g.beginPath();
      g.moveTo(p, 0);
      g.lineTo(p, size);
      g.moveTo(0, p);
      g.lineTo(size, p);
      g.stroke();
    }
  } else if (kind === 'hatch') {
    for (let i = -size; i < size * 2; i += size / 16) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + size, size);
      g.stroke();
    }
  } else if (kind === 'rings') {
    for (let r = size / 16; r < size * 0.75; r += size / 12) {
      g.beginPath();
      g.arc(size / 2, size / 2, r, 0, Math.PI * 2);
      g.stroke();
    }
  } else if (kind === 'dots') {
    for (let y = size / 24; y < size; y += size / 12) {
      for (let x = size / 24; x < size; x += size / 12) {
        g.beginPath();
        g.arc(x, y, size / 56, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else {
    for (let y = 0; y < size; y += size / 12) g.fillRect(0, y, size, size / 24);
  }
  return canvas;
}

/** An opaque canvas painted with a smooth two-colour gradient, to see layers stacked on top of it. */
export function gradient(from: string, to: string, size = 256): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  const fill = g.createLinearGradient(0, 0, size, size);
  fill.addColorStop(0, from);
  fill.addColorStop(1, to);
  g.fillStyle = fill;
  g.fillRect(0, 0, size, size);
  return canvas;
}

/** The valley's own extent, re-exported so examples that only need the sample data import one file. */
export { VALLEY };

const heights = new Map<number, HTMLCanvasElement>();

/**
 * The valley's heights as an 8-bit grey picture (LAKE_LEVEL black, PEAK white), the way terrain
 * is often shipped as plain images. Cached per size.
 */
export function heightCanvas(size = 256): HTMLCanvasElement {
  let canvas = heights.get(size);
  if (canvas) return canvas;
  canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  const img = g.createImageData(size, size);
  const w = VALLEY.east - VALLEY.west;
  for (let row = 0; row < size; row++) {
    const y = VALLEY.north - ((row + 0.5) / size) * w;
    for (let col = 0; col < size; col++) {
      const x = VALLEY.west + ((col + 0.5) / size) * w;
      const v = Math.round(((heightAt(x, y) - LAKE_LEVEL) / (PEAK - LAKE_LEVEL)) * 255);
      const i = (row * size + col) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  heights.set(size, canvas);
  return canvas;
}

/** A transparent canvas with one opaque disc in the middle: a mask for MaskLayer. */
export function disc(size = 256, radius = 0.38): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(size / 2, size / 2, size * radius, 0, Math.PI * 2);
  g.fill();
  return canvas;
}

/** `list[index]` wrapped round the ends of the list, typed as an item (the lists here are never empty). */
export function at<T>(list: readonly T[], index: number): T {
  return list[((index % list.length) + list.length) % list.length]!;
}
