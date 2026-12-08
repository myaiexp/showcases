// Test pictures painted in code on 2D canvases, so image, texture and conversion examples need no files
//
// Each painter returns a fresh canvas. `toDataUrl` turns one into a `data:` URL for `t.loadImage()`.

function canvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return [c, c.getContext('2d')!];
}

/** A `data:image/png` URL for a canvas: what `t.loadImage()` accepts without a network request. */
export function toDataUrl(c: HTMLCanvasElement): string {
  return c.toDataURL('image/png');
}

/** A portrait-like gradient face with hair, eyes, mouth and shoulders. Transparent outside it when `transparent`. */
export function portrait(opts: { width?: number; height?: number; transparent?: boolean } = {}): HTMLCanvasElement {
  const { width = 160, height = 200, transparent = false } = opts;
  const [c, g] = canvas(width, height);
  const cx = width / 2;
  if (!transparent) {
    const bg = g.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#2b4a7a');
    bg.addColorStop(1, '#8fb6d9');
    g.fillStyle = bg;
    g.fillRect(0, 0, width, height);
  }
  // Shoulders, then neck, head, hair, face features.
  g.fillStyle = '#3b2f5c';
  g.beginPath();
  g.ellipse(cx, height * 1.02, width * 0.46, height * 0.28, 0, Math.PI, 0);
  g.fill();
  g.fillStyle = '#c98f6a';
  g.fillRect(cx - width * 0.08, height * 0.62, width * 0.16, height * 0.2);
  const skin = g.createRadialGradient(cx - width * 0.08, height * 0.36, 4, cx, height * 0.42, width * 0.36);
  skin.addColorStop(0, '#ffe2c4');
  skin.addColorStop(1, '#c4825a');
  g.fillStyle = '#2a1a12';
  g.beginPath();
  g.ellipse(cx, height * 0.4, width * 0.31, height * 0.3, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = skin;
  g.beginPath();
  g.ellipse(cx, height * 0.45, width * 0.26, height * 0.28, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#2a1a12';
  g.beginPath();
  g.ellipse(cx, height * 0.22, width * 0.27, height * 0.1, 0, Math.PI, 0);
  g.fill();
  g.fillStyle = '#ffffff';
  for (const dx of [-0.1, 0.1]) {
    g.beginPath();
    g.ellipse(cx + width * dx, height * 0.42, width * 0.045, height * 0.025, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#1b1b2a';
  for (const dx of [-0.1, 0.1]) {
    g.beginPath();
    g.arc(cx + width * dx, height * 0.42, width * 0.02, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = '#8a3c3c';
  g.lineWidth = Math.max(2, width * 0.018);
  g.lineCap = 'round';
  g.beginPath();
  g.arc(cx, height * 0.5, width * 0.09, 0.2, Math.PI - 0.2);
  g.stroke();
  return c;
}

/** A sun sinking behind banded hills over a warm sky gradient. */
export function sunset(opts: { width?: number; height?: number } = {}): HTMLCanvasElement {
  const { width = 240, height = 150 } = opts;
  const [c, g] = canvas(width, height);
  const sky = g.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#1d1b4e');
  sky.addColorStop(0.5, '#c2478a');
  sky.addColorStop(0.75, '#ff9a4d');
  sky.addColorStop(1, '#ffe08a');
  g.fillStyle = sky;
  g.fillRect(0, 0, width, height);
  const sun = g.createRadialGradient(width * 0.62, height * 0.64, 2, width * 0.62, height * 0.64, height * 0.3);
  sun.addColorStop(0, '#fffbe0');
  sun.addColorStop(0.35, '#ffd36a');
  sun.addColorStop(1, 'rgba(255,150,60,0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, width, height);
  const hills = ['#5a2a5e', '#3a1c4a', '#1c0f2e'];
  hills.forEach((col, i) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, height);
    for (let x = 0; x <= width; x += 6) {
      g.lineTo(x, height * (0.72 + i * 0.1) + Math.sin(x * 0.04 + i * 2) * height * 0.05);
    }
    g.lineTo(width, height);
    g.fill();
  });
  return c;
}

/** A test card: a brightness ramp, colour bars, a ring and a diagonal cross. */
export function testPattern(opts: { width?: number; height?: number } = {}): HTMLCanvasElement {
  const { width = 200, height = 150 } = opts;
  const [c, g] = canvas(width, height);
  g.fillStyle = '#202028';
  g.fillRect(0, 0, width, height);
  const bars = ['#ffffff', '#ffe600', '#00e5ff', '#22dd44', '#ff33cc', '#ff2a2a', '#2a3cff'];
  bars.forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect((i * width) / bars.length, 0, width / bars.length + 1, height * 0.5);
  });
  const ramp = g.createLinearGradient(0, 0, width, 0);
  ramp.addColorStop(0, '#000');
  ramp.addColorStop(1, '#fff');
  g.fillStyle = ramp;
  g.fillRect(0, height * 0.5, width, height * 0.2);
  g.strokeStyle = '#fff';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(width / 2, height * 0.85, height * 0.12, 0, Math.PI * 2);
  g.moveTo(width * 0.2, height * 0.72);
  g.lineTo(width * 0.8, height * 0.98);
  g.moveTo(width * 0.8, height * 0.72);
  g.lineTo(width * 0.2, height * 0.98);
  g.stroke();
  return c;
}

/** A canvas that is repainted by `paint(seconds)`: orbiting glowing balls on a dark field. */
export function animatedCanvas(opts: { width?: number; height?: number } = {}): {
  canvas: HTMLCanvasElement;
  paint(seconds: number): void;
} {
  const { width = 200, height = 120 } = opts;
  const [c, g] = canvas(width, height);
  const colors = ['#ff5a7a', '#ffd23f', '#3fd0ff', '#9d7bff'];
  return {
    canvas: c,
    paint(s) {
      g.fillStyle = '#080a18';
      g.fillRect(0, 0, width, height);
      colors.forEach((col, i) => {
        const a = s * (0.9 + i * 0.35) + i * 1.7;
        const x = width / 2 + Math.cos(a) * width * (0.18 + i * 0.07);
        const y = height / 2 + Math.sin(a * 1.3) * height * (0.2 + i * 0.05);
        const glow = g.createRadialGradient(x, y, 1, x, y, height * 0.3);
        glow.addColorStop(0, '#ffffff');
        glow.addColorStop(0.25, col);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = glow;
        g.fillRect(0, 0, width, height);
      });
    },
  };
}
