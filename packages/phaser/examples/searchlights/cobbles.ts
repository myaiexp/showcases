// Cobblestones drawn in code: a colour canvas and its matching normal map
//
// Stones are cells around jittered seed points. A pixel's height rises with its distance from
// the nearest cell edge (second-nearest seed minus nearest), and the normal is the slope of that
// height field, packed into RGB the way normal maps store it (x, y, z mapped from -1..1 to 0..255).

export interface Cobbles {
  color: HTMLCanvasElement;
  normal: HTMLCanvasElement;
}

export function drawCobbles(width: number, height: number, cell = 46): Cobbles {
  const cols = Math.ceil(width / cell) + 2;
  const rows = Math.ceil(height / cell) + 2;
  let seed = 7;
  const rand = (): number => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const seeds: { x: number; y: number; tone: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      seeds.push({ x: (c - 1 + 0.2 + rand() * 0.6) * cell, y: (r - 1 + 0.2 + rand() * 0.6) * cell, tone: rand() });
    }
  }

  // Height (0 at the grout, 1 on a stone's crown) and the tone of the stone each pixel is on.
  const heightAt = new Float32Array(width * height);
  const toneAt = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cx = Math.floor(x / cell) + 1;
      const cy = Math.floor(y / cell) + 1;
      let d1 = Infinity;
      let d2 = Infinity;
      let tone = 0;
      for (let j = cy - 1; j <= cy + 1; j++) {
        for (let i = cx - 1; i <= cx + 1; i++) {
          const s = seeds[j * cols + i];
          if (!s) continue;
          const d = Math.hypot(x - s.x, y - s.y);
          if (d < d1) {
            d2 = d1;
            d1 = d;
            tone = s.tone;
          } else if (d < d2) d2 = d;
        }
      }
      const edge = Math.min(1, (d2 - d1) / 14);
      heightAt[y * width + x] = Math.sqrt(edge);
      toneAt[y * width + x] = tone;
    }
  }

  const color = document.createElement('canvas');
  const normal = document.createElement('canvas');
  color.width = normal.width = width;
  color.height = normal.height = height;
  const cImg = new ImageData(width, height);
  const nImg = new ImageData(width, height);
  const h = (x: number, y: number): number =>
    heightAt[Math.min(height - 1, Math.max(0, y)) * width + Math.min(width - 1, Math.max(0, x))]!;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const ht = h(x, y);
      const tone = toneAt[y * width + x]!;
      const grout = ht < 0.25;
      const base = grout ? 38 : 120 + tone * 70 + (rand() - 0.5) * 14;
      cImg.data[i] = base;
      cImg.data[i + 1] = base * 0.94;
      cImg.data[i + 2] = base * 0.86;
      cImg.data[i + 3] = 255;
      // Slope of the height field, steepened so the stone edges catch the light.
      const nx = (h(x - 1, y) - h(x + 1, y)) * 6;
      const ny = (h(x, y - 1) - h(x, y + 1)) * 6;
      const len = Math.hypot(nx, ny, 1);
      nImg.data[i] = ((nx / len) * 0.5 + 0.5) * 255;
      nImg.data[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      nImg.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      nImg.data[i + 3] = 255;
    }
  }
  color.getContext('2d')!.putImageData(cImg, 0, 0);
  normal.getContext('2d')!.putImageData(nImg, 0, 0);
  return { color, normal };
}
