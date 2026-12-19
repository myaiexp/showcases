// Palette Lab: the large ramp strip and the three colour-vision strips
import type { Ramp } from './scale.ts';
import { simulateRgb, VISIONS, type Vision } from './vision.ts';
import { surface, type Sized } from './viewutil.ts';

export interface RampView extends Sized {
  draw(ramp: Ramp): void;
}

/** The ramp as 256 steps, with a tick under each of the 7 stops the contrast list checks. */
export function createRampView(host: HTMLElement, ticks: boolean): RampView {
  const s = surface(host);
  return {
    resize: s.resize,
    draw(ramp) {
      const n = ramp.css.length;
      const step = s.w / n;
      ramp.css.forEach((c, i) => {
        s.ctx.fillStyle = c;
        s.ctx.fillRect(i * step, 0, step + 0.8, s.h);
      });
      if (!ticks) return;
      s.ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let k = 0; k < 7; k++) {
        const x = Math.min(s.w - 1.5, Math.max(0, (k / 6) * s.w - 0.75));
        s.ctx.fillRect(x, s.h - 5, 1.5, 5);
      }
    },
  };
}

const LABEL: Record<Vision, string> = { protan: 'Protan', deutan: 'Deutan', tritan: 'Tritan' };

/** Three thin strips: the ramp as protanopia, deuteranopia and tritanopia show it. */
export function createVisionView(host: HTMLElement): RampView {
  const s = surface(host);
  return {
    resize: s.resize,
    draw(ramp) {
      const { ctx } = s;
      const n = ramp.css.length;
      const labelW = 48;
      const gap = 6;
      const barH = Math.max(6, (s.h - gap * 2) / 3);
      const step = (s.w - labelW) / n;
      ctx.clearRect(0, 0, s.w, s.h);
      ctx.font = '11px Inter, system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      VISIONS.forEach((kind, row) => {
        const y = row * (barH + gap);
        ctx.fillStyle = 'rgba(255,255,255,0.58)';
        ctx.fillText(LABEL[kind], 0, y + barH / 2);
        for (let i = 0; i < n; i++) {
          const [r, g, b] = simulateRgb([ramp.rgb[i * 3] ?? 0, ramp.rgb[i * 3 + 1] ?? 0, ramp.rgb[i * 3 + 2] ?? 0], kind);
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(labelW + i * step, y, step + 0.8, barH);
        }
      });
    },
  };
}
