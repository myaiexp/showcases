// Music Box: the crank on its brass plate, with the spring gauge arcing around it
import { P, SERIF } from './data.ts';
import type { Layout } from './layout.ts';
import { CAP } from './motor.ts';

/** `turns` is the crank's cumulative turns; `energy` the spring's. `hint` shows the invitation to wind. */
export function drawCrank(c: CanvasRenderingContext2D, L: Layout, turns: number, energy: number, clock: number, hint: boolean): void {
  const { hub, crankR: r } = L;
  const ring = r * 1.38;
  const fill = Math.min(1, energy / CAP);
  if (fill > 0.002) {
    const a0 = 0.75 * Math.PI;
    const a1 = a0 + 1.5 * Math.PI * fill;
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,154,60,0.28)';
    c.lineWidth = 9;
    c.beginPath();
    c.arc(hub.x, hub.y, ring, a0, a1);
    c.stroke();
    c.strokeStyle = fill < 0.2 ? '#ff7a2a' : P.ember;
    c.lineWidth = 4;
    c.beginPath();
    c.arc(hub.x, hub.y, ring, a0, a1);
    c.stroke();
  }
  // the invitation: a breathing ring on the knob's path while nothing is wound
  if (hint) {
    c.strokeStyle = `rgba(255,227,161,${0.25 + 0.2 * Math.sin(clock * 3)})`;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(hub.x, hub.y, r * (1.02 + 0.03 * Math.sin(clock * 3)), 0, Math.PI * 2);
    c.stroke();
  }
  const a = turns * Math.PI * 2 - Math.PI * 0.6;
  const kx = hub.x + Math.cos(a) * r;
  const ky = hub.y + Math.sin(a) * r;
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(0,0,0,0.4)';
  c.lineWidth = r * 0.24;
  c.beginPath();
  c.moveTo(hub.x + 2, hub.y + 3);
  c.lineTo(kx + 2, ky + 3);
  c.stroke();
  c.strokeStyle = P.brassDark;
  c.lineWidth = r * 0.22;
  c.beginPath();
  c.moveTo(hub.x, hub.y);
  c.lineTo(kx, ky);
  c.stroke();
  c.strokeStyle = P.brassLit;
  c.lineWidth = r * 0.12;
  c.beginPath();
  c.moveTo(hub.x - 1, hub.y - 1);
  c.lineTo(kx - 1, ky - 1);
  c.stroke();
  // the hub cap and the turned knob
  for (const [x, y, rad] of [[hub.x, hub.y, r * 0.2], [kx, ky, r * 0.22]] as const) {
    const g = c.createRadialGradient(x - rad * 0.35, y - rad * 0.4, rad * 0.1, x, y, rad * 1.05);
    g.addColorStop(0, P.brassHi);
    g.addColorStop(0.55, P.brass);
    g.addColorStop(1, P.brassDark);
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, rad, 0, Math.PI * 2);
    c.fill();
  }
  if (hint) {
    // engraved, under the hub (wide) or beside it (stacked)
    c.fillStyle = 'rgba(46,27,6,0.85)';
    c.font = `italic 600 ${Math.max(11, Math.min(14, L.panel.w * 0.07))}px ${SERIF}`;
    c.textBaseline = 'middle';
    if (L.stacked) {
      c.textAlign = 'right';
      c.fillText('turn to wind', hub.x - ring - 18, hub.y);
    } else {
      c.textAlign = 'center';
      c.fillText('turn to wind', hub.x, hub.y + ring + 22);
    }
  }
}
