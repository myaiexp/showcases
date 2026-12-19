// The label at the record's centre: coloured disc, capitals caption, the fitted line, speed
import { SANS, SERIF } from '../../shared/fonts.ts';
import type { LabelFit } from './label.ts';

export type LabelInfo = { fit: LabelFit; caption: string };
const TAU = Math.PI * 2;

/** The label does not turn, so its text stays readable while the record spins. */
export function drawLabel(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, info: LabelInfo, tint: string): void {
  g.save();
  g.translate(cx, cy);
  g.fillStyle = tint;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(255,240,215,0.35)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(0, 0, r * 0.92, 0, TAU);
  g.stroke();
  const ls = (px: number): void => {
    if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`;
  };
  g.fillStyle = '#fbf1dc';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const cap = Math.max(6, Math.round(r * 0.15));
  g.font = `600 ${cap}px ${SANS}`;
  ls(0.8);
  g.fillText(info.caption, 0.4, -r * 0.74);
  g.fillText('33\u2153 RPM', 0.4, r * 0.76);
  ls(0);
  g.font = `400 ${info.fit.size}px ${SERIF}`;
  for (const line of info.fit.lines) g.fillText(line.text, 0, line.y);
  g.fillStyle = 'rgba(0,0,0,0.5)';
  g.beginPath();
  g.arc(0, 0, 2.2, 0, TAU);
  g.fill();
  g.restore();
}
