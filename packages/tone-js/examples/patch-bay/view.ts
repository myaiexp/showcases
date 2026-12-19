// The cable layer: ropes with plugs over the rack, and the cable being dragged
import { cablePoints, type Pt } from './cables.ts';
import type { Fit } from '../../shared/canvas.ts';

export interface CableDraw {
  a: Pt;
  b: Pt;
  color: string;
  seed: number;
  /** 0..1 signal activity, which brightens the cable. */
  level: number;
}

export interface Pull {
  from: Pt;
  to: Pt;
  color: string;
  /** The jack under the finger: true when a cable can land there, false when refused, null over nothing. */
  verdict: boolean | null;
}

export interface CableView {
  draw(t: number, cables: readonly CableDraw[], pull: Pull | null): void;
}

/** Every rope hangs above the canvas's bottom edge: the canvas ends where the rack does, so a lower rope would be cut off. */
export function createCableView(fit: Fit): CableView {
  const floor = (): number => fit.h - 12; // clears the rope width and its shadow
  const rope = (pts: Pt[], color: string, level: number): void => {
    const { ctx } = fit;
    const trace = (dy: number): void => {
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y + dy) : ctx.moveTo(p.x, p.y + dy)));
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.38)';
    ctx.lineWidth = 6;
    trace(4);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.72 + level * 0.28;
    ctx.lineWidth = 4.5;
    trace(0);
    ctx.stroke();
    ctx.globalAlpha = 0.35 + level * 0.4;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.2;
    trace(-1.2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  const plug = (p: Pt, color: string): void => {
    const { ctx } = fit;
    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0c0e13';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  };

  return {
    draw(t, cables, pull) {
      const { ctx } = fit;
      ctx.clearRect(0, 0, fit.w, fit.h);
      for (const c of cables) {
        rope(cablePoints(c.a, c.b, t, c.seed, floor()), c.color, c.level);
        plug(c.a, c.color);
        plug(c.b, c.color);
      }
      if (!pull) return;
      rope(cablePoints(pull.from, pull.to, t, 3, floor()), pull.color, 0.4);
      plug(pull.from, pull.color);
      ctx.strokeStyle = pull.verdict === false ? '#ff6b6b' : pull.verdict ? '#9dffb8' : '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.arc(pull.to.x, pull.to.y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    },
  };
}
