// The drawn mouth: lips, teeth and tongue whose opening follows F1 and whose rounding follows F2
import type { Mouth } from './formants.ts';
import type { Rect } from './layout.ts';

/** Draws the mouth centred in `r`, scaled uniformly so it keeps its proportions at any pane shape. */
export function drawMouth(ctx: CanvasRenderingContext2D, r: Rect, m: Mouth, level: number): void {
  const s = Math.min(r.w / 2.5, r.h / 1.6);
  if (s < 8) return;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const pulse = 1 + 0.18 * Math.min(1, level * 7);
  const half = s * (1.02 - 0.5 * m.round);
  const open = s * (0.05 + 0.6 * m.open) * pulse;
  const hu = open * 0.42;
  const hl = open * 0.58;
  const lip = s * (0.12 + 0.1 * m.round);
  const c = 0.5 + 0.25 * m.round;

  // One closed shape: the upper edge from the left corner to the right, the lower edge back.
  const shape = (grow: number): void => {
    const w = half + grow;
    const u = hu + grow * 0.9;
    const l = hl + grow * 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - w, cy);
    ctx.bezierCurveTo(cx - w * c, cy - u * 1.33, cx + w * c, cy - u * 1.33, cx + w, cy);
    ctx.bezierCurveTo(cx + w * c, cy + l * 1.33, cx - w * c, cy + l * 1.33, cx - w, cy);
    ctx.closePath();
  };

  ctx.save();
  const g = ctx.createLinearGradient(0, cy - hu - lip, 0, cy + hl + lip);
  g.addColorStop(0, '#d9566f');
  g.addColorStop(1, '#f07a8a');
  shape(lip);
  ctx.shadowColor = 'rgba(255,110,140,0.35)';
  ctx.shadowBlur = s * 0.35;
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;

  shape(0);
  ctx.fillStyle = '#1a0710';
  ctx.fill();
  ctx.clip();

  // Upper teeth show when the lips are spread and the jaw is not wide open.
  const teeth = Math.min(hu * 0.8, s * 0.2) * (1 - m.round) * (open > s * 0.12 ? 1 : 0.6);
  if (teeth > 1) {
    ctx.fillStyle = '#f3e9d9';
    ctx.fillRect(cx - half, cy - hu - 2, half * 2, teeth + 2);
  }
  // The tongue rises from below as the mouth opens.
  ctx.fillStyle = '#c8506a';
  ctx.beginPath();
  ctx.ellipse(cx, cy + hl * 1.05, half * 0.6, hl * (0.35 + 0.35 * m.open) + 1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
