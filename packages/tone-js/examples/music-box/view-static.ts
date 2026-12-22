// Music Box: the parts of the scene that never move: case, velvet, cylinder body, comb plate, crank plate
import { seeded } from '@/random.ts';
import { P, SERIF } from './data.ts';
import { baseY, colX, type Layout } from './layout.ts';
import { BRASS_STOPS, hGrad, rr, vGrad } from './paint.ts';

export function paintStatic(c: CanvasRenderingContext2D, L: Layout): void {
  wood(c, L);
  velvet(c, L);
  cylinder(c, L);
  plate(c, L);
  panel(c, L);
}

function wood(c: CanvasRenderingContext2D, L: Layout): void {
  c.fillStyle = vGrad(c, 0, L.h, [[0, P.woodA], [0.5, '#3d2413'], [1, P.woodB]]);
  c.fillRect(0, 0, L.w, L.h);
  const r = seeded(7);
  c.lineWidth = 1;
  for (let i = 0; i < Math.max(18, L.h / 5); i++) {
    const y = r() * L.h;
    const bow = (r() - 0.5) * 14;
    c.strokeStyle = r() < 0.5 ? 'rgba(20,8,2,0.14)' : 'rgba(255,200,140,0.05)';
    c.beginPath();
    c.moveTo(0, y);
    c.bezierCurveTo(L.w * 0.3, y + bow, L.w * 0.65, y - bow * 0.7, L.w, y + bow * 0.4);
    c.stroke();
  }
  c.strokeStyle = 'rgba(255,214,160,0.16)';
  rr(c, 0.5, 0.5, L.w - 1, L.h - 1, 6);
  c.stroke();
}

function velvet(c: CanvasRenderingContext2D, L: Layout): void {
  const { bed } = L;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.6)';
  c.shadowBlur = 8;
  c.fillStyle = P.velvetB;
  rr(c, bed.x, bed.y, bed.w, bed.h, 6);
  c.fill();
  c.restore();
  const g = c.createRadialGradient(bed.x + bed.w * 0.4, bed.y + bed.h * 0.35, 4, bed.x + bed.w * 0.5, bed.y + bed.h * 0.5, Math.max(bed.w, bed.h) * 0.75);
  g.addColorStop(0, P.velvetA);
  g.addColorStop(1, P.velvetB);
  c.fillStyle = g;
  rr(c, bed.x, bed.y, bed.w, bed.h, 6);
  c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.55)';
  c.lineWidth = 3;
  rr(c, bed.x + 1.5, bed.y + 1.5, bed.w - 3, bed.h - 3, 5);
  c.stroke();
}

function cylinder(c: CanvasRenderingContext2D, L: Layout): void {
  const { body, capW, R, cy } = L;
  const y0 = body.y;
  const y1 = body.y + body.h;
  // shaft stubs poking out past the caps
  c.fillStyle = vGrad(c, cy - R * 0.2, cy + R * 0.2, BRASS_STOPS);
  c.fillRect(body.x - capW - 6, cy - R * 0.2, 6, R * 0.4);
  c.fillRect(body.x + body.w + capW, cy - R * 0.2, 6, R * 0.4);
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.6)';
  c.shadowBlur = Math.max(8, R * 0.25);
  c.shadowOffsetY = R * 0.12;
  c.fillStyle = vGrad(c, y0, y1, BRASS_STOPS);
  c.fillRect(body.x, y0, body.w, body.h);
  c.restore();
  // end caps: a touch darker, with a groove where they meet the body
  for (const x of [body.x - capW, body.x + body.w]) {
    c.fillStyle = vGrad(c, y0, y1, BRASS_STOPS);
    c.fillRect(x, y0 + R * 0.03, capW, body.h - R * 0.06);
    c.fillStyle = 'rgba(40,20,4,0.28)';
    c.fillRect(x, y0, capW, body.h);
  }
  c.fillStyle = 'rgba(25,12,2,0.55)';
  c.fillRect(body.x - 1, y0, 2, body.h);
  c.fillRect(body.x + body.w - 1, y0, 2, body.h);
  c.fillStyle = 'rgba(255,236,170,0.35)';
  c.fillRect(body.x + 1, y0, 1, body.h);
  c.fillRect(body.x + body.w + 1, y0, 1, body.h);
  // soft darkening towards both ends, as light falls off along a long drum
  c.fillStyle = hGrad(c, body.x, body.x + body.w, [[0, 'rgba(20,8,0,0.35)'], [0.08, 'rgba(20,8,0,0)'], [0.92, 'rgba(20,8,0,0)'], [1, 'rgba(20,8,0,0.35)']]);
  c.fillRect(body.x, y0, body.w, body.h);
}

/** The comb's mounting block, slanted so low tines are long and high ones short, with two screws. */
function plate(c: CanvasRenderingContext2D, L: Layout): void {
  const th = Math.max(8, Math.min(16, L.work.h * 0.05));
  const xl = L.body.x - L.capW * 0.5;
  const xr = L.body.x + L.body.w + L.capW * 0.5;
  const k = (colX(L, 14) - colX(L, 0)) || 1;
  const yAt = (x: number): number => baseY(L, 0) + (baseY(L, 14) - baseY(L, 0)) * ((x - colX(L, 0)) / k);
  const yl = yAt(xl);
  const yr = yAt(xr);
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.6)';
  c.shadowBlur = 8;
  c.shadowOffsetY = 3;
  c.fillStyle = vGrad(c, Math.min(yl, yr), Math.max(yl, yr) + th, [[0, '#f0e4c4'], [0.4, '#b79d6e'], [1, '#6d5733']]);
  c.beginPath();
  c.moveTo(xl, yl);
  c.lineTo(xr, yr);
  c.lineTo(xr, yr + th);
  c.lineTo(xl, yl + th);
  c.closePath();
  c.fill();
  c.restore();
  c.strokeStyle = 'rgba(255,248,220,0.7)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(xl, yl + 0.5);
  c.lineTo(xr, yr + 0.5);
  c.stroke();
  for (const [x, y] of [[xl + th * 0.9, yl], [xr - th * 0.9, yr]] as const) screw(c, x, y + th * 0.5, th * 0.3);
}

function screw(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, '#fbe9b0');
  g.addColorStop(1, '#6b4412');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(30,15,2,0.8)';
  c.lineWidth = Math.max(1, r * 0.28);
  c.beginPath();
  c.moveTo(x - r * 0.7, y + r * 0.2);
  c.lineTo(x + r * 0.7, y - r * 0.2);
  c.stroke();
}

function panel(c: CanvasRenderingContext2D, L: Layout): void {
  const p = L.panel;
  const x = p.x + 6;
  const y = p.y + 6;
  const w = p.w - 12;
  const h = p.h - 12;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.6)';
  c.shadowBlur = 8;
  c.shadowOffsetY = 2;
  c.fillStyle = vGrad(c, y, y + h, [[0, '#d7ab55'], [0.5, '#b88a36'], [1, '#7c541a']]);
  rr(c, x, y, w, h, 8);
  c.fill();
  c.restore();
  c.strokeStyle = 'rgba(255,240,190,0.5)';
  c.lineWidth = 1;
  rr(c, x + 3.5, y + 3.5, w - 7, h - 7, 6);
  c.stroke();
  for (const [rx, ry] of [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]] as const) screw(c, rx, ry, 3.2);
  // socket the crank turns in, and the spring gauge's track and ticks
  const { hub, crankR } = L;
  const ring = crankR * 1.38;
  c.fillStyle = vGrad(c, hub.y - ring, hub.y + ring, [[0, '#3a2408'], [1, '#6e4b17']]);
  c.beginPath();
  c.arc(hub.x, hub.y, ring + 4, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(25,12,2,0.85)';
  c.lineWidth = 5;
  c.beginPath();
  c.arc(hub.x, hub.y, ring, 0.75 * Math.PI, 2.25 * Math.PI);
  c.stroke();
  c.strokeStyle = 'rgba(40,22,4,0.7)';
  c.lineWidth = 1;
  for (let i = 0; i <= 12; i++) {
    const a = 0.75 * Math.PI + (1.5 * Math.PI * i) / 12;
    c.beginPath();
    c.moveTo(hub.x + Math.cos(a) * (ring + 6), hub.y + Math.sin(a) * (ring + 6));
    c.lineTo(hub.x + Math.cos(a) * (ring + (i % 3 ? 9 : 12)), hub.y + Math.sin(a) * (ring + (i % 3 ? 9 : 12)));
    c.stroke();
  }
  if (p.h > 150 && !L.stacked) {
    c.textAlign = 'center';
    c.fillStyle = 'rgba(255,240,190,0.5)';
    c.font = `600 ${Math.max(10, Math.min(13, p.w * 0.075))}px ${SERIF}`;
    (c as unknown as { letterSpacing: string }).letterSpacing = '3px';
    c.fillText('WIND', hub.x + 1, y + 28);
    c.fillStyle = 'rgba(46,27,6,0.85)';
    c.fillText('WIND', hub.x, y + 27);
    (c as unknown as { letterSpacing: string }).letterSpacing = '0px';
  }
}
