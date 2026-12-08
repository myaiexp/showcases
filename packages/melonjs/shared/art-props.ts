// Sample art for melonJS examples, painted in code (sample data only)

/** A canvas made in the iframe's own realm, which is the one melonJS reads textures from. */
export function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext('2d') as CanvasRenderingContext2D];
}

/** A shaded gem: a lit sphere with a soft highlight and a dark rim. */
export function paintOrb(size: number, hue: number): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(size, size);
  const r = size / 2;
  const body = g.createRadialGradient(r * 0.7, r * 0.65, r * 0.1, r, r, r);
  body.addColorStop(0, `hsl(${hue} 90% 78%)`);
  body.addColorStop(0.55, `hsl(${hue} 80% 50%)`);
  body.addColorStop(1, `hsl(${hue} 70% 22%)`);
  g.fillStyle = body;
  g.beginPath();
  g.arc(r, r, r - 2, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = `hsl(${hue} 60% 12%)`;
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.7)';
  g.beginPath();
  g.ellipse(r * 0.68, r * 0.55, r * 0.22, r * 0.13, -0.6, 0, Math.PI * 2);
  g.fill();
  return canvas;
}

/** A tree on a transparent ground: trunk at the bottom, three lobes of leaves. */
export function paintTree(w: number, h: number): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(w, h);
  g.fillStyle = '#6b4423';
  g.fillRect(w * 0.44, h * 0.55, w * 0.12, h * 0.45);
  const lobes: [number, number, number, string][] = [
    [0.5, 0.38, 0.34, '#2f8f46'],
    [0.32, 0.5, 0.26, '#277a3b'],
    [0.68, 0.5, 0.26, '#277a3b'],
    [0.5, 0.28, 0.22, '#3fb15b'],
  ];
  for (const [x, y, r, c] of lobes) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(w * x, h * y, w * r, 0, Math.PI * 2);
    g.fill();
  }
  return canvas;
}

/** A slime: a hard-edged blob in flat shades, eyes and a mouth (reads well under recolouring). */
export function paintSlime(size: number): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(size, size);
  const s = size / 64;
  g.fillStyle = '#10301a';
  g.beginPath();
  g.ellipse(32 * s, 40 * s, 29 * s, 22 * s, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#2e9d4c';
  g.beginPath();
  g.ellipse(32 * s, 40 * s, 26 * s, 19 * s, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#6fe08a';
  g.beginPath();
  g.ellipse(26 * s, 32 * s, 15 * s, 9 * s, -0.2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#d6ffe0';
  g.beginPath();
  g.ellipse(20 * s, 28 * s, 5 * s, 3 * s, -0.5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#10301a';
  g.fillRect(21 * s, 38 * s, 6 * s, 9 * s);
  g.fillRect(37 * s, 38 * s, 6 * s, 9 * s);
  g.fillRect(27 * s, 52 * s, 10 * s, 3 * s);
  return canvas;
}

/** A landscape backdrop: sky gradient, a sun, hills and a checker floor. */
export function paintScene(w: number, h: number): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(w, h);
  const sky = g.createLinearGradient(0, 0, 0, h * 0.65);
  sky.addColorStop(0, '#3a6fd8');
  sky.addColorStop(1, '#f7c58a');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff3b0';
  g.beginPath();
  g.arc(w * 0.78, h * 0.3, h * 0.1, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#35607a';
  g.beginPath();
  g.moveTo(0, h * 0.65);
  for (let x = 0; x <= w; x += 8) g.lineTo(x, h * 0.5 + Math.sin(x / 55) * h * 0.07);
  g.lineTo(w, h * 0.65);
  g.fill();
  const tile = h / 14;
  for (let y = h * 0.65; y < h; y += tile) {
    for (let x = 0; x < w; x += tile * 2) {
      g.fillStyle = (Math.floor(y / tile) + Math.floor(x / tile / 2)) % 2 ? '#4a7a3a' : '#5e9448';
      g.fillRect(x, y, tile * 2, tile);
    }
  }
  return canvas;
}

/** A soft white dot: white so a particle tint multiplies cleanly, alpha fading to the rim. */
export function paintSoftDot(size: number): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(size, size);
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.5)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return canvas;
}
