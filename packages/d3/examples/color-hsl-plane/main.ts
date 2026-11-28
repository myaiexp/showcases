// A hue × lightness grid of d3.hsl colours with a roaming read-out
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { canvas, context } = stage.canvas();
      const m = { l: 6, r: 6, t: 6, b: stage.preview ? 36 : 56 };
      const cols = stage.preview ? 36 : 72, rows = stage.preview ? 12 : 22;
      const cw = (width - m.l - m.r) / cols, ch = (height - m.t - m.b) / rows;
      let s = 0.85;
      let cx = 0.3, cy = 0.4, hover = false;

      function draw(): void {
        context.clearRect(0, 0, width, height);
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) {
            context.fillStyle = d3.hsl((c / cols) * 360, s, 1 - (r + 0.5) / rows).formatHex();
            context.fillRect(m.l + c * cw, m.t + r * ch, cw + 0.5, ch + 0.5);
          }
        const h = cx * 360, l = 1 - cy;
        const color = d3.hsl(h, s, l);
        context.strokeStyle = l > 0.5 ? '#000' : '#fff';
        context.lineWidth = 2;
        context.strokeRect(m.l + cx * (cols - 1) * cw - 2, m.t + cy * (rows - 1) * ch - 2, cw + 4, ch + 4);
        context.fillStyle = color.formatHex();
        context.fillRect(m.l, height - m.b + 8, 40, m.b - 14);
        context.fillStyle = '#c9d3e0';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        const rgb = color.rgb();
        context.fillText(color.formatHsl().replace(/(\d+\.\d)\d+/g, '$1'), m.l + 48, height - m.b + 20);
        context.fillText(`${rgb.formatRgb()}  ${color.formatHex()}`, m.l + 48, height - m.b + 20 + (stage.preview ? 13 : 18));
      }
      draw();
      canvas.addEventListener('pointerenter', () => (hover = true));
      canvas.addEventListener('pointerleave', () => (hover = false));
      canvas.addEventListener('pointermove', (e) => {
        const [px, py] = d3.pointer(e);
        cx = Math.max(0, Math.min(1, (px - m.l) / (width - m.l - m.r)));
        cy = Math.max(0, Math.min(1, (py - m.t) / (height - m.t - m.b)));
        draw();
      });
      if (stage.bar) slider(stage.bar, 'saturation', [0, 1, 0.01], s, (v) => ((s = v), draw()));
      stage.own(
        d3.timer((t) => {
          if (hover) return;
          if (stage.preview) s = 0.5 + 0.5 * Math.sin(t / 1500) ** 2;
          cx = 0.5 + 0.45 * Math.sin(t / 2300);
          cy = 0.5 + 0.4 * Math.sin(t / 1700);
          draw();
        }),
      );
    },
    { height: 420 },
  );

export default mount;
