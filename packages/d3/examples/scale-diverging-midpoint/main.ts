// Diverging scale: moving the midpoint
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { volcano } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { width, height } = stage;
      const v = await volcano();
      const { context } = stage.canvas();
      const [lo, hi] = d3.extent(v.values) as [number, number];
      const cell = Math.min((width - 80) / v.width, height / v.height);
      const oy = (height - cell * v.height) / 2;
      // the scale: [min, pivot, max] with the pivot drawn in the interpolator's middle colour
      const color = d3.scaleDiverging([lo, (lo + hi) / 2, hi], d3.interpolateRdBu).unknown('#222');

      function draw(pivot: number): void {
        color.domain([lo, pivot, hi]);
        context.clearRect(0, 0, width, height);
        v.values.forEach((h, i) => {
          context.fillStyle = color(h);
          context.fillRect(12 + (i % v.width) * cell, oy + Math.floor(i / v.width) * cell, cell + 0.6, cell + 0.6);
        });
        for (let y = 0; y < height - 40; y++) {
          context.fillStyle = color(hi - (y / (height - 40)) * (hi - lo));
          context.fillRect(width - 56, 20 + y, 14, 1.5);
        }
        context.fillStyle = '#fff';
        context.font = '11px system-ui';
        const py = 20 + ((hi - pivot) / (hi - lo)) * (height - 40);
        context.fillRect(width - 60, py, 22, 1.5);
        context.fillText(`${pivot.toFixed(0)} m`, width - 36, py + 4);
      }
      if (stage.bar) {
        slider(stage.bar, 'pivot (m)', [lo + 5, hi - 5, 1], (lo + hi) / 2, draw);
        draw((lo + hi) / 2);
      } else {
        stage.own(d3.timer((t) => draw(lo + (hi - lo) * (0.5 + 0.35 * Math.sin(t / 1100)))));
      }
    },
    { height: 400 },
  );

export default mount;
