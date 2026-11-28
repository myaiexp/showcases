// Pictures painted in code for Raster examples: canvases or data: URLs

/** A small seeded random generator, so pictures are the same on every visit. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A sunset over hills with a big sun: strong shapes and smooth colour runs, so pixel and
 * colour-averaging examples have something to find. Stands in for the tutorials' Mona Lisa.
 */
export function sunset(w = 240, h = 180): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#1b1446');
  sky.addColorStop(0.45, '#c2407a');
  sky.addColorStop(0.75, '#ffb35c');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  const sun = g.createRadialGradient(w * 0.62, h * 0.58, 0, w * 0.62, h * 0.58, h * 0.32);
  sun.addColorStop(0, '#fff6c8');
  sun.addColorStop(0.55, '#ffd36a');
  sun.addColorStop(1, 'rgba(255,180,90,0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, w, h);
  const hills = ['#5b2a6e', '#3a1d55', '#22123a'];
  hills.forEach((color, i) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) {
      const y = h * (0.62 + i * 0.11) + Math.sin(x / (30 + i * 14) + i * 2) * h * 0.06;
      g.lineTo(x, y);
    }
    g.lineTo(w, h);
    g.fill();
  });
  return c;
}

/** A face-like portrait in flat colours: head, eyes, hair, collar, on a warm background. */
export function portrait(w = 160, h = 200): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#3d5a3a');
  bg.addColorStop(1, '#16241a');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a1a12';
  g.beginPath();
  g.ellipse(w / 2, h * 0.42, w * 0.34, h * 0.34, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e0b08a';
  g.beginPath();
  g.ellipse(w / 2, h * 0.45, w * 0.24, h * 0.27, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#1d140e';
  for (const dx of [-0.1, 0.1]) {
    g.beginPath();
    g.ellipse(w * (0.5 + dx), h * 0.42, w * 0.035, h * 0.02, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = '#8c4a3a';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(w / 2, h * 0.52, w * 0.08, 0.2, Math.PI - 0.2);
  g.stroke();
  g.fillStyle = '#3b2a50';
  g.beginPath();
  g.moveTo(0, h);
  g.quadraticCurveTo(w / 2, h * 0.62, w, h);
  g.fill();
  return c;
}

/** Soft noise blobs in a palette: a texture for pattern and blend examples. */
export function blobs(w = 128, h = 128, seed = 7): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  const rand = seeded(seed);
  g.fillStyle = '#1a1f2b';
  g.fillRect(0, 0, w, h);
  const colors = ['#ff6b6b', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff'];
  for (let i = 0; i < 26; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 8 + rand() * 26;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, colors[i % colors.length]!);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}

/** A canvas as a data: URL, for `new Raster(url)` and `raster.source = url`. */
export function toURL(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png');
}
