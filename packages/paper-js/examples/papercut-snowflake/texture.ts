// The table under the paper: a deep winter-blue felt with fibres, painted on a canvas in code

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
 * A lit-from-the-middle blue ground with fine fibres and speckle, painted at `w` x `h` CSS pixels
 * times `dpr`, so it is sharp at the canvas's own size. The same pattern on every visit.
 */
export function paperTexture(w: number, h: number, dpr: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * dpr));
  c.height = Math.max(1, Math.round(h * dpr));
  const g = c.getContext('2d')!;
  g.scale(dpr, dpr);
  const rand = seeded(1812);
  const area = (w * h) / (960 * 600);
  const base = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) * 0.55);
  base.addColorStop(0, '#1d4c7b');
  base.addColorStop(0.55, '#123758');
  base.addColorStop(1, '#091a2e');
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);

  g.lineCap = 'round';
  for (let i = 0; i < 1500 * area; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 6 + rand() * 22;
    const a = rand() * Math.PI;
    g.strokeStyle = rand() < 0.5 ? `rgba(170,205,240,${0.025 + rand() * 0.04})` : `rgba(0,10,30,${0.04 + rand() * 0.05})`;
    g.lineWidth = 0.6 + rand() * 0.8;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + (rand() - 0.5) * 6, y + Math.sin(a) * len * 0.5 + (rand() - 0.5) * 6, x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  for (let i = 0; i < 5000 * area; i++) {
    g.fillStyle = rand() < 0.5 ? 'rgba(200,225,255,0.05)' : 'rgba(0,0,0,0.06)';
    g.fillRect(rand() * w, rand() * h, 1.2, 1.2);
  }
  return c;
}
