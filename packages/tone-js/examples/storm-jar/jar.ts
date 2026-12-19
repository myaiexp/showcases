// The jar: its layout (one uniform scale, so it stays a jar at any aspect), outline and glass
export interface Layout {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ASPECT = 0.86; // body width over height

/** The jar's box inside a stage of w x h, centred, with room for the table below. */
export function layout(w: number, h: number): Layout {
  let jh = h * 0.9;
  let jw = jh * ASPECT;
  if (jw > w * 0.88) {
    jw = w * 0.88;
    jh = jw / ASPECT;
  }
  return { x: (w - jw) / 2, y: h * 0.04 + (h * 0.9 - jh) / 2, w: jw, h: jh };
}

/** Jar outline: a lip, a neck, shoulders, a body with rounded corners. Interior coordinates are u, v in 0..1. */
export function outline(L: Layout): Path2D {
  const p = new Path2D();
  const X = (u: number): number => L.x + u * L.w;
  const Y = (v: number): number => L.y + v * L.h;
  const r = 0.1 * L.w;
  p.moveTo(X(0.07), Y(0.05));
  p.lineTo(X(0.93), Y(0.05));
  p.lineTo(X(0.93), Y(0.14));
  p.bezierCurveTo(X(0.93), Y(0.2), X(1), Y(0.2), X(1), Y(0.3));
  p.lineTo(X(1), Y(1) - r);
  p.quadraticCurveTo(X(1), Y(1), X(1) - r, Y(1));
  p.lineTo(X(0) + r, Y(1));
  p.quadraticCurveTo(X(0), Y(1), X(0), Y(1) - r);
  p.lineTo(X(0), Y(0.3));
  p.bezierCurveTo(X(0), Y(0.2), X(0.07), Y(0.2), X(0.07), Y(0.14));
  p.closePath();
  return p;
}

/** Glass over the scene: thick edge, lip, highlights and a lit base. `flash` brightens all of it. */
export function drawGlass(c: CanvasRenderingContext2D, L: Layout, path: Path2D, flash: number): void {
  const X = (u: number): number => L.x + u * L.w;
  const Y = (v: number): number => L.y + v * L.h;
  const lit = 0.22 + 0.5 * flash;
  c.save();
  c.lineJoin = 'round';
  c.lineWidth = Math.max(3, L.w * 0.034);
  c.strokeStyle = `rgba(170,205,235,${0.2 + 0.3 * flash})`;
  c.stroke(path);
  c.lineWidth = 1.2;
  c.strokeStyle = `rgba(235,246,255,${0.35 + 0.5 * flash})`;
  c.stroke(path);

  // Lip: a ring around the mouth.
  const lip = c.createLinearGradient(0, Y(0.03), 0, Y(0.08));
  lip.addColorStop(0, `rgba(215,236,255,${0.5 + 0.4 * flash})`);
  lip.addColorStop(1, 'rgba(120,160,200,0.18)');
  c.fillStyle = lip;
  c.beginPath();
  c.roundRect(X(0.045), Y(0.03), L.w * 0.91, L.h * 0.04, L.h * 0.02);
  c.fill();

  // Long highlight down the left, a short one on the right, a sheen on the shoulder.
  c.lineCap = 'round';
  c.lineWidth = Math.max(3, L.w * 0.03);
  c.strokeStyle = `rgba(255,255,255,${lit * 0.55})`;
  c.beginPath();
  c.moveTo(X(0.09), Y(0.36));
  c.lineTo(X(0.09), Y(0.78));
  c.stroke();
  c.lineWidth = Math.max(2, L.w * 0.016);
  c.strokeStyle = `rgba(255,255,255,${lit * 0.42})`;
  c.beginPath();
  c.moveTo(X(0.09), Y(0.83));
  c.lineTo(X(0.09), Y(0.86));
  c.moveTo(X(0.93), Y(0.42));
  c.lineTo(X(0.93), Y(0.6));
  c.stroke();
  c.lineWidth = Math.max(2, L.w * 0.02);
  c.strokeStyle = `rgba(255,255,255,${lit * 0.4})`;
  c.beginPath();
  c.moveTo(X(0.2), Y(0.25));
  c.quadraticCurveTo(X(0.12), Y(0.27), X(0.07), Y(0.33));
  c.stroke();

  // Heavy glass base.
  const base = c.createLinearGradient(0, Y(0.93), 0, Y(1));
  base.addColorStop(0, 'rgba(160,200,230,0)');
  base.addColorStop(1, `rgba(190,225,250,${0.3 + 0.35 * flash})`);
  c.fillStyle = base;
  c.fillRect(X(0.02), Y(0.93), L.w * 0.96, L.h * 0.07);
  c.restore();
}
