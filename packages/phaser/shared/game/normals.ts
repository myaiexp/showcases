// Normal maps from height maps drawn in code, for the lit games (Sobel over grey levels)

/** RGBA pixels, as in ImageData (which node has not, so the tests use plain objects). */
export interface Pixels {
  width: number;
  height: number;
  data: Uint8ClampedArray<ArrayBuffer>;
}

/**
 * Reads the red channel of `src` as height (0 low, 255 high) and returns a tangent-space normal
 * map: x right, y up, encoded as 128 ± 127. Edges clamp. `strength` steepens the slopes.
 */
export function normalsFromHeight(src: Pixels, strength = 2): Pixels {
  const { width: w, height: h, data } = src;
  const out: Pixels = { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
  const at = (x: number, y: number): number => {
    const cx = Math.min(w - 1, Math.max(0, x));
    const cy = Math.min(h - 1, Math.max(0, y));
    return data[(cy * w + cx) * 4]! / 255;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx =
        at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
      const dy =
        at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
      // Rising to the right tilts the normal left; rising downward (image y) tilts it up.
      let nx = -dx * strength;
      let ny = dy * strength;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;
      const i = (y * w + x) * 4;
      out.data[i] = Math.round(128 + nx * 127);
      out.data[i + 1] = Math.round(128 + ny * 127);
      out.data[i + 2] = Math.round(128 + nz * 127);
      out.data[i + 3] = 255;
    }
  }
  return out;
}

/** A canvas holding the normal map of the height canvas `height`. */
export function normalCanvas(height: HTMLCanvasElement, strength = 2): HTMLCanvasElement {
  const ctx = height.getContext('2d', { willReadFrequently: true })!;
  const map = normalsFromHeight(ctx.getImageData(0, 0, height.width, height.height), strength);
  const out = document.createElement('canvas');
  out.width = height.width;
  out.height = height.height;
  out.getContext('2d')!.putImageData(new ImageData(map.data, map.width, map.height), 0, 0);
  return out;
}
