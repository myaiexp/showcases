// Pictures painted in code for the Effects and Media examples: no file is ever fetched
//
// Each painting is drawn once on a canvas with a fixed seed and handed back as a data: URL, which an
// example passes through `files` (`'assets/sunset.jpg': paint('sunset')`). The same call returns the
// same picture, so a card and a full view show the same footage.

export type Painting = 'sunset' | 'city' | 'meadow' | 'poster';

const cache = new Map<string, string>();

function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ridge(ctx: CanvasRenderingContext2D, w: number, h: number, base: number, amp: number, seed: number, fill: string | CanvasGradient): void {
  const r = rng(seed);
  const p = [r() * 6, r() * 6, r() * 6];
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) {
    const u = x / w;
    const y = base - amp * (0.5 * Math.sin(u * 5 + p[0]!) + 0.3 * Math.sin(u * 11 + p[1]!) + 0.2 * Math.sin(u * 23 + p[2]!));
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function sunset(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.7);
  sky.addColorStop(0, '#1b1850');
  sky.addColorStop(0.45, '#b4407a');
  sky.addColorStop(0.75, '#ff8a5c');
  sky.addColorStop(1, '#ffd98a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w * 0.62, h * 0.56, 10, w * 0.62, h * 0.56, h * 0.6);
  glow.addColorStop(0, '#fff6c8');
  glow.addColorStop(0.25, '#ffd98acc');
  glow.addColorStop(1, '#ffd98a00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fffbe6';
  ctx.beginPath();
  ctx.arc(w * 0.62, h * 0.56, h * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ridge(ctx, w, h, h * 0.62, h * 0.18, 3, '#5a2d6e');
  ridge(ctx, w, h, h * 0.7, h * 0.14, 8, '#3a1d57');
  const sea = ctx.createLinearGradient(0, h * 0.72, 0, h);
  sea.addColorStop(0, '#ff9a62');
  sea.addColorStop(1, '#23163f');
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.74, w, h * 0.26);
  const r = rng(5);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(255,240,200,${0.15 + r() * 0.4})`;
    const y = h * 0.75 + r() * h * 0.24;
    const half = 12 + (y - h * 0.75) * 0.9 * r();
    ctx.fillRect(w * 0.62 - half, y, half * 2, 3 + r() * 4);
  }
  ctx.strokeStyle = '#2a1342';
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    const x = w * 0.2 + i * 70 + r() * 30;
    const y = h * 0.25 + r() * 80;
    ctx.beginPath();
    ctx.moveTo(x - 22, y);
    ctx.quadraticCurveTo(x - 8, y - 14, x, y);
    ctx.quadraticCurveTo(x + 8, y - 14, x + 22, y);
    ctx.stroke();
  }
}

function city(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#050a24');
  sky.addColorStop(0.7, '#1b2a6b');
  sky.addColorStop(1, '#5a3a8a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const r = rng(11);
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`;
    ctx.fillRect(r() * w, r() * h * 0.5, 2, 2);
  }
  ctx.fillStyle = '#fff4c9';
  ctx.beginPath();
  ctx.arc(w * 0.8, h * 0.2, 54, 0, Math.PI * 2);
  ctx.fill();
  for (const [layer, color, top] of [[0, '#101a45', 0.35], [1, '#0a1030', 0.5]] as const) {
    let x = -20;
    while (x < w) {
      const bw = 60 + r() * 90;
      const bh = h * (top + r() * 0.3) * (layer ? 0.9 : 1);
      ctx.fillStyle = color;
      ctx.fillRect(x, h - bh, bw, bh);
      if (layer) {
        for (let wy = h - bh + 16; wy < h - 18; wy += 26) {
          for (let wx = x + 10; wx < x + bw - 14; wx += 22) {
            if (r() > 0.45) {
              ctx.fillStyle = r() > 0.8 ? '#7fe7ff' : '#ffd36e';
              ctx.fillRect(wx, wy, 10, 14);
            }
          }
        }
      }
      x += bw + 4;
    }
  }
}

function meadow(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.7);
  sky.addColorStop(0, '#3a9cff');
  sky.addColorStop(1, '#bfe8ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffe566';
  ctx.beginPath();
  ctx.arc(w * 0.18, h * 0.2, 70, 0, Math.PI * 2);
  ctx.fill();
  const r = rng(21);
  ctx.fillStyle = '#ffffffee';
  for (let c = 0; c < 4; c++) {
    const cx = w * (0.3 + c * 0.2) + r() * 40;
    const cy = h * (0.15 + r() * 0.18);
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.ellipse(cx + k * 34 - 70, cy + (k % 2) * 8, 52, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ridge(ctx, w, h, h * 0.62, h * 0.12, 4, '#3fb05a');
  ridge(ctx, w, h, h * 0.78, h * 0.1, 9, '#2c8f48');
  for (let i = 0; i < 160; i++) {
    const x = r() * w;
    const y = h * 0.7 + r() * h * 0.3;
    ctx.fillStyle = ['#ff4f7a', '#ffd23f', '#ffffff', '#c58bff'][Math.floor(r() * 4)]!;
    ctx.beginPath();
    ctx.arc(x, y, 3 + (y / h) * 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function poster(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#ff4f7a');
  bg.addColorStop(1, '#ffb347');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1b1050';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(w * 0.35, h * 0.35);
  ctx.lineTo(w * 0.7, h);
  ctx.fill();
  const orb = ctx.createRadialGradient(w * 0.58, h * 0.4, 20, w * 0.62, h * 0.45, h * 0.36);
  orb.addColorStop(0, '#fff7d6');
  orb.addColorStop(0.5, '#3df0c2');
  orb.addColorStop(1, '#0a5a68');
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(w * 0.62, h * 0.45, h * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) ctx.fillRect(w * 0.06, h * (0.12 + i * 0.045), w * (0.22 - i * 0.02), h * 0.018);
}

const PAINTERS: Record<Painting, (ctx: CanvasRenderingContext2D, w: number, h: number) => void> = { sunset, city, meadow, poster };

/** A painting as a JPEG data: URL (1280 x 720 unless sized), cached per kind and size. */
export function paint(kind: Painting, w = 1280, h = 720): string {
  const key = `${kind}:${w}x${h}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  PAINTERS[kind](ctx, w, h);
  const url = canvas.toDataURL('image/jpeg', 0.9);
  cache.set(key, url);
  return url;
}
