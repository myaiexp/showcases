// hcl(h, c, l) cells, with the colours color.displayable() rejects drawn faint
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
      const { context } = stage.canvas();
      const m = { l: 34, r: 8, t: 22, b: 8 };
      const cols = stage.preview ? 48 : 96, rows = stage.preview ? 16 : 32;
      const cw = (width - m.l - m.r) / cols, ch = (height - m.t - m.b) / rows;
      let L = 60;

      function draw(): void {
        context.clearRect(0, 0, width, height);
        let ok = 0;
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) {
            const color = d3.hcl((c / cols) * 360, 130 * (1 - (r + 0.5) / rows), L);
            const shown = color.displayable();
            if (shown) ok++;
            context.globalAlpha = shown ? 1 : 0.08;
            context.fillStyle = shown ? color.formatHex() : '#fff';
            context.fillRect(m.l + c * cw, m.t + r * ch, cw + 0.5, ch + 0.5);
          }
        context.globalAlpha = 1;
        context.fillStyle = '#c9d3e0';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`hcl(h, c, ${Math.round(L)}) · ${Math.round((100 * ok) / (rows * cols))}% displayable`, m.l, 14);
        context.save();
        context.translate(12, height / 2);
        context.rotate(-Math.PI / 2);
        context.textAlign = 'center';
        context.fillText('chroma →', 0, 0);
        context.restore();
      }
      draw();
      if (stage.bar) slider(stage.bar, 'lightness', [5, 95, 1], L, (v) => ((L = v), draw()));
      else stage.own(d3.timer((t) => ((L = 55 + 38 * Math.sin(t / 1400)), draw())));
    },
    { height: 440 },
  );

export default mount;
