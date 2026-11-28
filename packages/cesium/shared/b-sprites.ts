// Small canvases painted in code: soft puffs, pins, rings
export function paint(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  return c;
}

/** A soft round glow in `css` (white by default): particles, lens flare and cloud stand-ins. */
export function glow(size = 32, css = '255,255,255'): HTMLCanvasElement {
  return paint(size, size, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, `rgba(${css},1)`);
    r.addColorStop(0.4, `rgba(${css},0.5)`);
    r.addColorStop(1, `rgba(${css},0)`);
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
  });
}

/** A map pin with a dot, drawn in `css`. */
export function pin(css: string, size = 48): HTMLCanvasElement {
  return paint(size, size, (g, w, h) => {
    g.fillStyle = css;
    g.beginPath();
    g.arc(w / 2, h * 0.38, w * 0.3, Math.PI * 0.85, Math.PI * 0.15);
    g.lineTo(w / 2, h * 0.95);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath();
    g.arc(w / 2, h * 0.38, w * 0.11, 0, Math.PI * 2);
    g.fill();
  });
}

/** An arrow pointing up (north), for billboards with a rotation or aligned axis. */
export function arrow(css: string, size = 48): HTMLCanvasElement {
  return paint(size, size, (g, w, h) => {
    g.fillStyle = css;
    g.beginPath();
    g.moveTo(w / 2, h * 0.05);
    g.lineTo(w * 0.85, h * 0.9);
    g.lineTo(w / 2, h * 0.7);
    g.lineTo(w * 0.15, h * 0.9);
    g.closePath();
    g.fill();
  });
}

/** A checker of two colours: a picture to drape on a material's `image` uniform. */
export function tiles(a: string, b: string, size = 64, n = 4): HTMLCanvasElement {
  return paint(size, size, (g, w, h) => {
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        g.fillStyle = (x + y) % 2 ? a : b;
        g.fillRect((x * w) / n, (y * h) / n, w / n + 1, h / n + 1);
      }
    g.strokeStyle = 'rgba(255,255,255,0.8)';
    g.lineWidth = 3;
    g.strokeRect(1, 1, w - 2, h - 2);
  });
}
