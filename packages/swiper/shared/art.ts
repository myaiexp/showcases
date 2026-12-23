// Slide pictures painted in code as data: URLs, standing in for photos
//
// Cards must not fetch and the repo ships no image files, so every example takes its slide
// pictures from here. `picture(i)` is one of twelve scenes (landscapes, a city, the sea,
// abstract shapes); each URL is painted once per page per size and cached.

export interface Scene {
  /** Short place-like title for a caption. */
  title: string;
  /** One-line subtitle. */
  place: string;
  /** Dominant colour, for backgrounds and accents behind the picture. */
  tint: string;
}

export const SCENES: readonly Scene[] = [
  { title: 'Glacier Lake', place: 'Morning, 6:40', tint: '#3d7bd9' },
  { title: 'Desert Dunes', place: 'Late afternoon', tint: '#e08a3c' },
  { title: 'Night City', place: 'Downtown, 23:10', tint: '#7a4fe0' },
  { title: 'Northern Lights', place: 'Lapland, January', tint: '#2fc99a' },
  { title: 'Open Sea', place: 'Twenty miles out', tint: '#1f9fc2' },
  { title: 'Pine Ridge', place: 'After the rain', tint: '#3f9a5a' },
  { title: 'Red Canyon', place: 'Noon', tint: '#c9503a' },
  { title: 'Volcano', place: 'Still smoking', tint: '#e0453c' },
  { title: 'Lavender Hills', place: 'Dusk', tint: '#a76fd6' },
  { title: 'Snow Peaks', place: 'Clear day', tint: '#8fb8e8' },
  { title: 'Sunset Bay', place: 'Low tide', tint: '#f06a5a' },
  { title: 'Deep Space', place: 'No signal', tint: '#4b5bd6' },
];

/** Repeatable numbers in [0, 1) for one slide's art: a xorshift from a scrambled seed, cut to five decimals. */
function seededArt(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

type G = CanvasRenderingContext2D;

function sky(g: G, w: number, h: number, stops: string[]): void {
  const grad = g.createLinearGradient(0, 0, 0, h);
  stops.forEach((c, i) => grad.addColorStop(i / (stops.length - 1), c));
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
}

function disc(g: G, x: number, y: number, r: number, color: string, glow = 0): void {
  if (glow) {
    const halo = g.createRadialGradient(x, y, r * 0.5, x, y, r * glow);
    halo.addColorStop(0, color);
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    g.globalAlpha = 0.45;
    g.fillStyle = halo;
    g.fillRect(x - r * glow, y - r * glow, r * glow * 2, r * glow * 2);
    g.globalAlpha = 1;
  }
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** A ridge line across the picture: `base` is its height as a fraction of h. */
function ridge(g: G, w: number, h: number, base: number, amp: number, color: string, rand: () => number, jag = 1): void {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, h);
  let y = h * base;
  for (let x = 0; x <= w + 20; x += 20 / jag) {
    y += (rand() - 0.5) * amp * jag;
    y = Math.min(Math.max(y, h * (base - 0.18)), h * (base + 0.12));
    g.lineTo(x, y);
  }
  g.lineTo(w, h);
  g.closePath();
  g.fill();
}

function stars(g: G, w: number, h: number, n: number, rand: () => number): void {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 0.3 + rand() * 0.7;
    g.fillStyle = '#fff';
    g.fillRect(rand() * w, rand() * h * 0.7, 1 + rand() * 1.5, 1 + rand() * 1.5);
  }
  g.globalAlpha = 1;
}

function waves(g: G, w: number, h: number, top: number, colors: string[], rand: () => number): void {
  colors.forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    const y0 = h * top + (i * h * (1 - top)) / colors.length;
    g.moveTo(0, h);
    const phase = rand() * 6;
    for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x / (30 + i * 12) + phase) * (4 + i * 2));
    g.lineTo(w, h);
    g.fill();
  });
}

const PAINTERS: ((g: G, w: number, h: number, rand: () => number) => void)[] = [
  (g, w, h, r) => {
    sky(g, w, h, ['#9cc9f5', '#e8f2fb']);
    ridge(g, w, h, 0.45, 40, '#7f9bbf', r, 1.4);
    ridge(g, w, h, 0.55, 30, '#4f6e94', r);
    g.fillStyle = '#2f7fc4';
    g.fillRect(0, h * 0.68, w, h);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 14; i++) g.fillRect(r() * w, h * (0.7 + r() * 0.28), 20 + r() * 60, 2);
  },
  (g, w, h, r) => {
    sky(g, w, h, ['#f6b26b', '#fbe3b0']);
    disc(g, w * 0.72, h * 0.3, h * 0.09, '#fff3c4', 3);
    ['#e3a25c', '#d4874a', '#bd6c38', '#9c5229'].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, h);
      const y0 = h * (0.5 + i * 0.12);
      for (let x = 0; x <= w; x += 10) g.lineTo(x, y0 + Math.sin(x / (90 - i * 10) + i * 2 + r()) * 18);
      g.lineTo(w, h);
      g.fill();
    });
  },
  (g, w, h, r) => {
    sky(g, w, h, ['#0b0820', '#2a1557', '#6b2f86']);
    stars(g, w, h, 60, r);
    for (let x = 0; x < w; ) {
      const bw = 18 + r() * 40;
      const bh = h * (0.25 + r() * 0.5);
      g.fillStyle = `hsl(${250 + r() * 30} 35% ${8 + r() * 10}%)`;
      g.fillRect(x, h - bh, bw, bh);
      for (let wy = h - bh + 6; wy < h - 6; wy += 9)
        for (let wx = x + 4; wx < x + bw - 4; wx += 7)
          if (r() < 0.35) {
            g.fillStyle = r() < 0.5 ? '#ffd27a' : '#8fe3ff';
            g.fillRect(wx, wy, 3, 4);
          }
      x += bw + 2;
    }
  },
  (g, w, h, r) => {
    sky(g, w, h, ['#03121c', '#082a35', '#0c3b3b']);
    stars(g, w, h, 80, r);
    for (let band = 0; band < 3; band++) {
      const grad = g.createLinearGradient(0, h * 0.1, 0, h * 0.6);
      grad.addColorStop(0, 'rgba(80,255,180,0)');
      grad.addColorStop(0.5, band === 1 ? 'rgba(150,90,255,0.45)' : 'rgba(60,255,170,0.5)');
      grad.addColorStop(1, 'rgba(60,255,170,0)');
      g.fillStyle = grad;
      g.beginPath();
      const ph = r() * 5;
      g.moveTo(0, h * 0.6);
      for (let x = 0; x <= w; x += 10) g.lineTo(x, h * (0.15 + band * 0.08) + Math.sin(x / 70 + ph) * 30);
      for (let x = w; x >= 0; x -= 10) g.lineTo(x, h * (0.5 + band * 0.04) + Math.sin(x / 90 + ph) * 20);
      g.fill();
    }
    ridge(g, w, h, 0.8, 16, '#04161a', r);
  },
  (g, w, h, r) => {
    sky(g, w, h, ['#5fb4e8', '#c9ecfa']);
    disc(g, w * 0.25, h * 0.25, h * 0.07, '#fffbe0', 2.5);
    waves(g, w, h, 0.5, ['#2a9fd0', '#1f86b8', '#16699a', '#0f4f78'], r);
  },
  (g, w, h, r) => {
    sky(g, w, h, ['#b9d3c9', '#e9f1e6']);
    ridge(g, w, h, 0.5, 24, '#8fb3a1', r);
    for (let layer = 0; layer < 3; layer++) {
      const shade = ['#4f8a67', '#2f6a48', '#1d4a31'][layer]!;
      for (let i = 0; i < 26; i++) {
        const x = r() * w;
        const base = h * (0.62 + layer * 0.14);
        const th = h * (0.18 + r() * 0.12);
        g.fillStyle = shade;
        g.beginPath();
        g.moveTo(x, base - th);
        g.lineTo(x - th * 0.28, base);
        g.lineTo(x + th * 0.28, base);
        g.fill();
      }
      g.fillRect(0, h * (0.62 + layer * 0.14), w, h);
    }
  },
  (g, w, h, r) => {
    sky(g, w, h, ['#f7c58a', '#f3e0c0']);
    ridge(g, w, h, 0.42, 50, '#d9734f', r, 0.6);
    ridge(g, w, h, 0.58, 40, '#b8482f', r, 0.6);
    ridge(g, w, h, 0.78, 30, '#8a2f22', r, 0.6);
  },
  (g, w, h, r) => {
    sky(g, w, h, ['#2a1016', '#6e2420', '#d1552e']);
    for (let i = 0; i < 9; i++) {
      g.globalAlpha = 0.25;
      disc(g, w * 0.5 + (r() - 0.3) * 80 + i * 8, h * (0.28 - i * 0.025), 20 + i * 6, '#5b4c4a');
    }
    g.globalAlpha = 1;
    g.fillStyle = '#1e0d0e';
    g.beginPath();
    g.moveTo(w * 0.1, h);
    g.lineTo(w * 0.44, h * 0.38);
    g.lineTo(w * 0.56, h * 0.38);
    g.lineTo(w * 0.9, h);
    g.fill();
    g.fillStyle = '#ff7a2a';
    g.fillRect(w * 0.46, h * 0.38, w * 0.08, 4);
  },
  (g, w, h, r) => {
    sky(g, w, h, ['#3b2a63', '#b773b8', '#f4b1a0']);
    disc(g, w * 0.5, h * 0.48, h * 0.11, '#ffd9b0', 2.2);
    ['#8d63b8', '#7650a3', '#5d3c88', '#452a6b'].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, h);
      const y0 = h * (0.52 + i * 0.12);
      for (let x = 0; x <= w; x += 10) g.lineTo(x, y0 + Math.sin(x / 110 + i + r()) * 22);
      g.lineTo(w, h);
      g.fill();
    });
  },
  (g, w, h, r) => {
    sky(g, w, h, ['#3c78c9', '#a9cdf2']);
    ridge(g, w, h, 0.5, 70, '#eef4fb', r, 0.7);
    ridge(g, w, h, 0.62, 50, '#b7c9dd', r, 0.7);
    ridge(g, w, h, 0.8, 30, '#6c87a6', r, 0.7);
  },
  (g, w, h, r) => {
    sky(g, w, h, ['#ff8a5c', '#ffcf8a']);
    disc(g, w * 0.5, h * 0.55, h * 0.16, '#fff0c2', 2);
    waves(g, w, h, 0.58, ['#e8735a', '#c45a55', '#8f4352', '#5c2f45'], r);
  },
  (g, w, h, r) => {
    sky(g, w, h, ['#050414', '#120d33']);
    stars(g, w, h * 1.4, 140, r);
    const neb = g.createRadialGradient(w * 0.6, h * 0.45, 4, w * 0.6, h * 0.45, h * 0.5);
    neb.addColorStop(0, 'rgba(160,110,255,0.7)');
    neb.addColorStop(1, 'rgba(40,40,160,0)');
    g.fillStyle = neb;
    g.fillRect(0, 0, w, h);
    disc(g, w * 0.3, h * 0.62, h * 0.18, '#d98a5a');
    g.strokeStyle = 'rgba(255,220,180,0.7)';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(w * 0.3, h * 0.62, h * 0.32, h * 0.06, -0.3, 0, Math.PI * 2);
    g.stroke();
  },
];

const cache = new Map<string, string>();

/** Scene `i` (wrapping past 12) painted at `w`×`h` as a JPEG data: URL. */
export function picture(i: number, w = 640, h = 400): string {
  const n = ((i % PAINTERS.length) + PAINTERS.length) % PAINTERS.length;
  const key = `${n}:${w}x${h}`;
  let url = cache.get(key);
  if (!url) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    PAINTERS[n]!(c.getContext('2d')!, w, h, seededArt(n + 1));
    url = c.toDataURL('image/jpeg', 0.86);
    cache.set(key, url);
  }
  return url;
}

/** Scene `i`'s title, subtitle and tint (wrapping past 12). */
export function scene(i: number): Scene {
  return SCENES[((i % SCENES.length) + SCENES.length) % SCENES.length]!;
}
