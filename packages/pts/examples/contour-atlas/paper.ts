// The printed sheet around the map: ruler border, title block, legend and scale bar
import type { CanvasForm } from 'pts';
import type { Atlas } from './atlas.ts';
import { rampHex, type Ramp } from './ramp.ts';
import { INK, SERIF } from './scene.ts';
import { placeName, sheetNumber } from './names.ts';

/** Metres one px of the sheet stands for. */
export const M_PER_PX = 8;

interface Spaced {
  letterSpacing?: string;
}

/** Letter-spaced small caps for the title; the property is newer than some lib typings. */
function spacing(form: CanvasForm, px: number): void {
  (form.ctx as unknown as Spaced).letterSpacing = `${px}px`;
}

/** Alternating black and paper boxes in a band just outside the neatline, as on a survey sheet. */
export function ruler(form: CanvasForm, a: Atlas, preview: boolean): void {
  const m = a.sheet.map;
  const band = preview ? 3 : 4.5;
  const step = Math.max(24, Math.round(50 / a.field.cell) * a.field.cell);
  const ctx = form.ctx;
  ctx.fillStyle = INK;
  const run = (x: number, y: number, w: number, h: number, horizontal: boolean): void => {
    const len = horizontal ? w : h;
    for (let o = 0, i = 0; o < len; o += step, i++) {
      if (i % 2) continue;
      const l = Math.min(step, len - o);
      if (horizontal) ctx.fillRect(x + o, y, l, h);
      else ctx.fillRect(x, y + o, w, l);
    }
  };
  run(m.x, m.y - band, m.w, band, true);
  run(m.x, m.y + m.h, m.w, band, true);
  run(m.x - band, m.y, band, m.h, false);
  run(m.x + m.w, m.y, band, m.h, false);
  form.strokeOnly(INK, 0.9).rect([[m.x - band, m.y - band], [m.x + m.w + band, m.y + m.h + band]]);
  form.strokeOnly(INK, 0.9).rect([[m.x, m.y], [m.x + m.w, m.y + m.h]]);
}

/** Title block: the sheet's name and number, small caps over an italic place line. */
export function title(form: CanvasForm, a: Atlas, preview: boolean): void {
  const t = a.sheet.top;
  const ctx = form.ctx;
  const name = placeName(a.seed);
  const num = sheetNumber(a.seed);
  ctx.fillStyle = INK;
  if (preview || a.sheet.compact) {
    form.font(preview ? 10.5 : 11.5, '700', 'normal', 1.2, SERIF).alignText('left', 'middle');
    spacing(form, 2);
    const head = 'CONTOUR ATLAS';
    ctx.fillText(head, t.x, t.y + t.h / 2 - (preview ? 1 : 0));
    const w = form.getTextWidth(head) + 2 * head.length;
    spacing(form, 0);
    form.font(preview ? 10.5 : 11.5, '500', 'italic', 1.2, SERIF);
    ctx.fillText(`Sheet ${num}, ${name}`, t.x + w + 8, t.y + t.h / 2 - (preview ? 1 : 0));
    return;
  }
  form.font(15, '700', 'normal', 1.2, SERIF).alignText('left', 'alphabetic');
  spacing(form, 3.4);
  ctx.fillText('CONTOUR ATLAS', t.x, t.y + 22);
  spacing(form, 0);
  form.font(13, '500', 'italic', 1.2, SERIF);
  ctx.fillText(`Sheet ${num}, ${name}`, t.x, t.y + 41);
}

function niceBar(maxPx: number): { px: number; metres: number } {
  let best = { px: 20, metres: 20 * M_PER_PX };
  for (const metres of [100, 200, 250, 500, 1000, 2000, 5000]) {
    const px = metres / M_PER_PX;
    if (px <= maxPx) best = { px, metres };
  }
  return best;
}

const fmtM = (m: number): string => (m >= 1000 ? `${m / 1000} km` : `${m} m`);

/**
 * The legend band below the map, built from the right: scale bar, then the elevation ramp,
 * then the interval note if there is still room. Pieces that do not fit are left out.
 */
export function legend(form: CanvasForm, a: Atlas, ramp: Ramp): void {
  const lg = a.sheet.legend;
  if (lg.h <= 0) return;
  const ctx = form.ctx;
  const mid = lg.y + lg.h / 2 + 3;
  const small = a.sheet.compact ? 9.5 : 10.5;
  form.font(small, '500', 'italic', 1.2, SERIF).alignText('left', 'alphabetic');
  ctx.fillStyle = INK;
  let right = lg.x + lg.w;

  // scale bar: two boxes, 0 / half / full
  const bar = niceBar(Math.min(150, lg.w * 0.26));
  const bx = right - bar.px;
  form.fillOnly(INK).rect([[bx, mid - 8], [bx + bar.px / 2, mid - 4]]);
  form.strokeOnly(INK, 0.8).rect([[bx, mid - 8], [bx + bar.px, mid - 4]]);
  ctx.fillStyle = INK;
  ctx.fillText('0', bx - 2, mid + 8);
  const endLabel = fmtM(bar.metres);
  ctx.fillText(endLabel, bx + bar.px - form.getTextWidth(endLabel) / 2, mid + 8);
  right = bx - 26;

  // elevation ramp: land from the shore up to 1000 m, with the seabed on its left
  const rw = Math.min(190, Math.max(96, right - lg.x - 12));
  if (right - lg.x >= 100) {
    const x0 = right - rw;
    const seaW = rw * 0.2;
    const landW = rw - seaW;
    const seg = 40;
    for (let k = 0; k < seg; k++) {
      form.fillOnly(rampHex(ramp, -(1 - k / seg) * ramp.seaSpan * 0.9)).rect([[x0 + (seaW * k) / seg, mid - 8], [x0 + (seaW * (k + 1)) / seg + 0.6, mid - 4]]);
      form.fillOnly(rampHex(ramp, (k / (seg - 1)) * ramp.landSpan)).rect([[x0 + seaW + (landW * k) / seg, mid - 8], [x0 + seaW + (landW * (k + 1)) / seg + 0.6, mid - 4]]);
    }
    form.strokeOnly(INK, 0.8).rect([[x0, mid - 8], [x0 + rw, mid - 4]]);
    ctx.fillStyle = INK;
    ctx.fillText('sea', x0, mid + 8);
    for (const v of [0, 500, 1000]) {
      const tx = x0 + seaW + (landW * v) / ramp.landSpan;
      const text = v === 1000 ? '1000 m' : String(v);
      const w = form.getTextWidth(text);
      ctx.fillText(text, Math.min(tx - w / 2, x0 + rw - w), mid + 8);
    }
    right = x0 - 26;
  }

  const note = `Contour interval ${a.interval} m, every fifth drawn heavy and numbered`;
  const short = `Interval ${a.interval} m`;
  const room = right - lg.x;
  const text = form.getTextWidth(note) < room ? note : form.getTextWidth(short) < room ? short : '';
  if (text) ctx.fillText(text, lg.x, mid + 8);
}
