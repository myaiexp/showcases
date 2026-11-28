// Images painted in code for image shaders: photos, a grid, alpha logos
//
// The docs' image shaders take an <img> (u_image). Nothing here is fetched: each picture is
// painted once per page on a canvas, kept as a data: URL, and handed out as a decoded <img>
// (ShaderMount throws on an image that has not finished loading). Photos are JPEG, logos
// PNG with a transparent background, which liquid metal, gem smoke and heatmap need.

export type PictureName = 'landscape' | 'stillLife' | 'poster' | 'grid' | 'tiles';
export type LogoName = 'star' | 'ring' | 'drop' | 'bolt' | 'heart' | 'letter';

const urls = new Map<string, string>();

/** A data: URL of the picture, painted on first use. */
export function pictureUrl(name: PictureName): string {
  return cached(name, () => PAINTERS[name]());
}

/** A data: URL of a white logo shape on a transparent 1024² canvas. */
export function logoUrl(name: LogoName): string {
  return cached(`logo:${name}`, () => paintLogo(name));
}

export const loadPicture = (name: PictureName): Promise<HTMLImageElement> => loadImage(pictureUrl(name));
export const loadLogo = (name: LogoName): Promise<HTMLImageElement> => loadImage(logoUrl(name));

/** Loads a local URL (data: or blob:) into a decoded <img>; any other URL is refused. */
export async function loadImage(url: string): Promise<HTMLImageElement> {
  if (!/^(data|blob):/.test(url)) throw new Error(`Paper Shaders gallery loads no remote images: ${url.slice(0, 60)}`);
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

function cached(key: string, paint: () => string): string {
  let url = urls.get(key);
  if (!url) urls.set(key, (url = paint()));
  return url;
}

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

/** Seeded random numbers, so every page paints the same pictures. */
function rng(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PAINTERS: Record<PictureName, () => string> = { landscape, stillLife, poster, grid, tiles };

/** Sunset over mountains and a lake, 1200×800. */
function landscape(): string {
  const [c, g] = canvas(1200, 800);
  const horizon = 520;
  const sky = g.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#1b2a6b');
  sky.addColorStop(0.45, '#7b3f8c');
  sky.addColorStop(0.75, '#f0715a');
  sky.addColorStop(1, '#ffc46b');
  g.fillStyle = sky;
  g.fillRect(0, 0, 1200, horizon);
  const sun = g.createRadialGradient(760, 430, 10, 760, 430, 260);
  sun.addColorStop(0, 'rgba(255,245,200,1)');
  sun.addColorStop(0.25, 'rgba(255,220,140,0.9)');
  sun.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, 1200, horizon);
  const rand = rng(7);
  const ridges = ['#5b3b78', '#3c2a5e', '#231a40'];
  ridges.forEach((color, i) => {
    const base = 360 + i * 60;
    const phase = rand() * 10;
    g.beginPath();
    g.moveTo(0, horizon);
    for (let x = 0; x <= 1200; x += 8) {
      const y =
        base -
        70 * Math.sin(x / (180 - i * 30) + phase) -
        35 * Math.sin(x / 53 + phase * 2) -
        12 * Math.sin(x / 17 + phase);
      g.lineTo(x, Math.min(horizon, y));
    }
    g.lineTo(1200, horizon);
    g.closePath();
    g.fillStyle = color;
    g.fill();
  });
  // The lake mirrors the sky, broken into ripples.
  g.save();
  g.translate(0, horizon * 2);
  g.scale(1, -1);
  g.globalAlpha = 0.75;
  g.drawImage(c, 0, 0, 1200, horizon, 0, 0, 1200, horizon);
  g.restore();
  g.fillStyle = 'rgba(20,20,60,0.35)';
  g.fillRect(0, horizon, 1200, 800 - horizon);
  for (let y = horizon + 4; y < 800; y += 6 + (y - horizon) / 20) {
    g.fillStyle = `rgba(255,220,180,${0.12 * rand()})`;
    g.fillRect(rand() * 1200 - 200, y, 200 + rand() * 600, 2);
  }
  // Pines on the near shore.
  g.fillStyle = '#120d24';
  for (let i = 0; i < 26; i++) {
    const x = (i / 26) * 1200 + rand() * 30;
    const h = 60 + rand() * 90;
    if (x > 380 && x < 900) continue;
    g.beginPath();
    g.moveTo(x, horizon - h);
    g.lineTo(x - h * 0.22, horizon + 2);
    g.lineTo(x + h * 0.22, horizon + 2);
    g.fill();
  }
  return c.toDataURL('image/jpeg', 0.9);
}

/** Fruit on a table against a wall, 1024×1024. */
function stillLife(): string {
  const [c, g] = canvas(1024, 1024);
  const wall = g.createLinearGradient(0, 0, 1024, 640);
  wall.addColorStop(0, '#2e4a5c');
  wall.addColorStop(1, '#14232d');
  g.fillStyle = wall;
  g.fillRect(0, 0, 1024, 640);
  const table = g.createLinearGradient(0, 640, 0, 1024);
  table.addColorStop(0, '#a5683a');
  table.addColorStop(1, '#4d2a14');
  g.fillStyle = table;
  g.fillRect(0, 640, 1024, 384);
  const fruit = (x: number, y: number, r: number, light: string, dark: string): void => {
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath();
    g.ellipse(x + r * 0.3, y + r * 0.92, r * 1.05, r * 0.25, 0, 0, Math.PI * 2);
    g.fill();
    const shade = g.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.1);
    shade.addColorStop(0, '#fff8e0');
    shade.addColorStop(0.12, light);
    shade.addColorStop(1, dark);
    g.fillStyle = shade;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  fruit(330, 640, 150, '#ff9a2e', '#8a3300');
  fruit(610, 690, 120, '#ffe45c', '#8c6b00');
  fruit(800, 620, 135, '#e8363d', '#4f0610');
  const rand = rng(3);
  for (let i = 0; i < 14; i++) {
    fruit(470 + rand() * 120, 820 + rand() * 90 - (i % 3) * 30, 34, '#a36be0', '#2c0c4f');
  }
  g.strokeStyle = '#3d2410';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(800, 490);
  g.quadraticCurveTo(810, 450, 840, 430);
  g.stroke();
  return c.toDataURL('image/jpeg', 0.9);
}

/** A bold printed poster with type and colour blocks, 1024×1024. */
function poster(): string {
  const [c, g] = canvas(1024, 1024);
  g.fillStyle = '#f2ead8';
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = '#e0412f';
  g.beginPath();
  g.arc(640, 400, 300, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#1d4ed8';
  g.fillRect(90, 520, 420, 400);
  g.fillStyle = '#f5c518';
  g.beginPath();
  g.moveTo(560, 960);
  g.lineTo(960, 960);
  g.lineTo(760, 600);
  g.fill();
  g.fillStyle = '#111';
  g.font = '900 250px system-ui, sans-serif';
  g.textBaseline = 'alphabetic';
  g.fillText('PAPER', 60, 300);
  g.font = '700 64px system-ui, sans-serif';
  g.fillText('SHADERS · 2026', 80, 1000 - 20);
  return c.toDataURL('image/jpeg', 0.92);
}

/** A checkerboard with grid lines and rings, where every distortion shows, 1024×1024. */
function grid(): string {
  const [c, g] = canvas(1024, 1024);
  const cell = 64;
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      g.fillStyle = (x + y) % 2 ? '#202638' : '#e9ecf5';
      g.fillRect(x * cell, y * cell, cell, cell);
    }
  }
  g.strokeStyle = '#ff4d6d';
  g.lineWidth = 6;
  for (let r = 100; r < 720; r += 120) {
    g.beginPath();
    g.arc(512, 512, r, 0, Math.PI * 2);
    g.stroke();
  }
  g.strokeStyle = '#2ee6a6';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(512, 0);
  g.lineTo(512, 1024);
  g.moveTo(0, 512);
  g.lineTo(1024, 512);
  g.stroke();
  return c.toDataURL('image/png');
}

/** Swimming-pool mosaic: small blue tiles with a darker lane line, 1024×1024. */
function tiles(): string {
  const [c, g] = canvas(1024, 1024);
  const rand = rng(11);
  const t = 32;
  g.fillStyle = '#d8eef5';
  g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += t) {
    for (let x = 0; x < 1024; x += t) {
      const lane = x >= 448 && x < 576;
      const l = lane ? 22 + rand() * 6 : 62 + rand() * 14;
      g.fillStyle = `hsl(${lane ? 222 : 192 + rand() * 12} 70% ${l}%)`;
      g.fillRect(x + 2, y + 2, t - 4, t - 4);
    }
  }
  return c.toDataURL('image/jpeg', 0.9);
}

function paintLogo(name: LogoName): string {
  const [c, g] = canvas(1024, 1024);
  g.fillStyle = '#fff';
  g.translate(512, 512);
  g.beginPath();
  switch (name) {
    case 'star':
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 190 : 420;
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
      g.fill();
      break;
    case 'ring':
      g.arc(0, 0, 400, 0, Math.PI * 2);
      g.arc(0, 0, 240, 0, Math.PI * 2, true);
      g.fill();
      break;
    case 'drop':
      g.moveTo(0, -430);
      g.bezierCurveTo(140, -220, 330, -40, 330, 140);
      g.arc(0, 140, 330, 0, Math.PI);
      g.bezierCurveTo(-330, -40, -140, -220, 0, -430);
      g.fill();
      break;
    case 'bolt':
      for (const [x, y] of [
        [80, -440],
        [-280, 60],
        [-20, 60],
        [-100, 440],
        [280, -80],
        [20, -80],
        [140, -440],
      ] as const)
        g.lineTo(x, y);
      g.closePath();
      g.fill();
      break;
    case 'heart':
      g.moveTo(0, 380);
      g.bezierCurveTo(-420, 120, -460, -260, -220, -330);
      g.bezierCurveTo(-90, -370, 0, -260, 0, -190);
      g.bezierCurveTo(0, -260, 90, -370, 220, -330);
      g.bezierCurveTo(460, -260, 420, 120, 0, 380);
      g.fill();
      break;
    case 'letter':
      g.font = '900 860px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('P', 0, 40);
      break;
  }
  return c.toDataURL('image/png');
}
