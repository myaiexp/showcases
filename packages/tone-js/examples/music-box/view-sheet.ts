// Music Box: the unrolled sheet: a flat, editable map of the cylinder, tines up the side, steps across
import { P, SERIF, TINE_NAMES } from './data.ts';
import { cellH, cellW, sheetSteps, type Layout } from './layout.ts';
import { hGrad, mix, rr, vGrad } from './paint.ts';
import { STEPS, STEPS_PER_BAR, TINES, type Pins } from './pins.ts';
import type { Vibes } from './view-cyl.ts';

/** Draws the sheet revealed from the top down by `u` (0 rolled up, 1 flat). */
export function drawSheet(c: CanvasRenderingContext2D, L: Layout, pins: Pins, stepPos: number, page: number, clock: number, v: Vibes, u: number): void {
  const { sheet, grid } = L;
  const e = u * u * (3 - 2 * u);
  const reveal = sheet.h * e;
  c.save();
  c.beginPath();
  c.rect(sheet.x - 4, sheet.y - 4, sheet.w + 8, reveal + 4);
  c.clip();
  c.shadowColor = 'rgba(0,0,0,0.5)';
  c.shadowBlur = 10;
  c.fillStyle = vGrad(c, sheet.y, sheet.y + sheet.h, [[0, '#f1e7cc'], [1, '#d9caa6']]);
  rr(c, sheet.x, sheet.y, sheet.w, sheet.h, 5);
  c.fill();
  c.shadowColor = 'transparent';

  const cw = cellW(L);
  const ch = cellH(L);
  const n = sheetSteps(L);
  const off = L.paged ? page * STEPS_PER_BAR : 0;

  // staff lines: one per tine, the natural-note rows shaded like keys
  for (let r = 0; r < TINES; r++) {
    const tine = TINES - 1 - r;
    if (tine % 2 === 0) {
      c.fillStyle = 'rgba(120,90,40,0.07)';
      c.fillRect(grid.x, grid.y + r * ch, grid.w, ch);
    }
  }
  c.lineWidth = 1;
  for (let i = 0; i <= n; i++) {
    const strong = (i + off) % STEPS_PER_BAR === 0 ? 0.55 : (i + off) % 4 === 0 ? 0.3 : 0.1;
    c.strokeStyle = `rgba(90,62,24,${strong})`;
    const x = Math.round(grid.x + i * cw) + 0.5;
    c.beginPath();
    c.moveTo(x, grid.y);
    c.lineTo(x, grid.y + grid.h);
    c.stroke();
  }
  if (ch >= 9) {
    c.fillStyle = P.paperInk;
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    c.font = `600 ${Math.min(12, Math.max(8, ch * 0.62))}px ${SERIF}`;
    for (let r = 0; r < TINES; r++) c.fillText(TINE_NAMES[TINES - 1 - r]!, grid.x - 5, grid.y + (r + 0.5) * ch);
  }

  // empty positions are small drilled holes, pins are brass domes
  const rad = Math.min(cw, ch) * 0.36;
  for (let i = 0; i < n; i++) {
    const step = i + off;
    for (let r = 0; r < TINES; r++) {
      const tine = TINES - 1 - r;
      const x = grid.x + (i + 0.5) * cw;
      const y = grid.y + (r + 0.5) * ch;
      if (!pins.has(step, tine)) {
        c.fillStyle = 'rgba(70,46,16,0.2)';
        c.beginPath();
        c.arc(x, y, Math.max(1, rad * 0.22), 0, Math.PI * 2);
        c.fill();
        continue;
      }
      const age = clock - v.hits[step * TINES + tine]!;
      const g = c.createRadialGradient(x - rad * 0.35, y - rad * 0.4, rad * 0.1, x, y, rad * 1.1);
      g.addColorStop(0, P.brassHi);
      g.addColorStop(0.5, P.brass);
      g.addColorStop(1, P.brassDark);
      c.fillStyle = 'rgba(40,20,0,0.3)';
      c.beginPath();
      c.arc(x + rad * 0.2, y + rad * 0.3, rad, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, rad, 0, Math.PI * 2);
      c.fill();
      if (age >= 0 && age < 0.4) {
        c.fillStyle = `rgba(255,227,161,${(1 - age / 0.4) * 0.8})`;
        c.beginPath();
        c.arc(x, y, rad * (1.2 + 1.6 * age), 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  // the playhead: where the comb meets the sheet
  const px = ((stepPos % STEPS) - off + STEPS) % STEPS;
  if (px < n) {
    const x = grid.x + (px + 0.5) * cw;
    c.fillStyle = hGrad(c, x - cw, x + cw, [[0, 'rgba(255,154,60,0)'], [0.5, 'rgba(255,154,60,0.28)'], [1, 'rgba(255,154,60,0)']]);
    c.fillRect(x - cw, grid.y, cw * 2, grid.h);
    c.strokeStyle = mix('#c26a12', P.ember, 0.6 + 0.4 * Math.sin(clock * 6));
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, grid.y - 3);
    c.lineTo(x, grid.y + grid.h + 3);
    c.stroke();
  }
  c.restore();

  // the sheet's leading edge as a brass roll, until it is fully unrolled
  if (e < 0.999) {
    const y = sheet.y + reveal;
    c.fillStyle = vGrad(c, y - 3, y + 7, [[0, '#f7e4a6'], [0.4, '#c08a30'], [1, '#4a2e0c']]);
    rr(c, sheet.x - 2, y - 3, sheet.w + 4, 10, 5);
    c.fill();
  }
}
