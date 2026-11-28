// blur() on a noisy signal and blur2() on the volcano grid, one radius for both
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { volcano } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { values, width: gw, height: gh } = await volcano();
      const { width, height } = stage;
      const { context } = stage.canvas();
      const rnd = d3.randomNormal.source(d3.randomLcg(7))(0, 1);
      const signal = d3.range(width).map((i) => Math.sin(i / 30) * 1.4 + rnd());
      const noisyGrid = values.map((v, i) => v + 14 * Math.sin(i * 12.9898) * Math.cos(i * 4.1414));
      const stripH = Math.round(height * 0.4);
      const color = d3.scaleSequential(d3.interpolateMagma).domain(d3.extent(values) as [number, number]);
      const off = document.createElement('canvas');
      off.width = gw;
      off.height = gh;
      const octx = off.getContext('2d')!;
      let r = 0;

      function draw(): void {
        const s = Float64Array.from(signal);
        const g = Float64Array.from(noisyGrid);
        if (r > 0) {
          d3.blur(s, r * 2);
          d3.blur2({ data: g, width: gw }, r, r);
        }
        context.clearRect(0, 0, width, height);
        context.strokeStyle = '#4cc9a0';
        context.lineWidth = 1.4;
        context.beginPath();
        s.forEach((v, i) => (i ? context.lineTo(i, stripH / 2 - v * (stripH / 7)) : context.moveTo(i, stripH / 2 - v * (stripH / 7))));
        context.stroke();
        const img = octx.createImageData(gw, gh);
        g.forEach((v, i) => {
          const c = d3.rgb(color(v));
          img.data.set([c.r, c.g, c.b, 255], i * 4);
        });
        octx.putImageData(img, 0, 0);
        context.imageSmoothingEnabled = false;
        const k = Math.min(width / gw, (height - stripH - 22) / gh);
        context.drawImage(off, (width - gw * k) / 2, stripH + 18, gw * k, gh * k);
        context.fillStyle = '#e8eef7';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(stage.preview ? `blur radius ${r.toFixed(1)}` : `blur(signal, ${(r * 2).toFixed(1)}) · blur2(grid, ${r.toFixed(1)}, ${r.toFixed(1)})`, 8, 14);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'radius', [0, 12, 0.5], r, (v) => ((r = v), draw()));
      else stage.own(d3.timer((ms) => ((r = Math.max(0, 6 * (0.5 + 0.5 * Math.sin(ms / 1200)) - 0.3)), draw())));
    },
    { height: 460 },
  );

export default mount;
