// Sequential scale: interpolator
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { volcano } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { width, height } = stage;
      const v = await volcano();
      const { canvas, context } = stage.canvas();
      void canvas;
      const options: Record<string, (t: number) => string> = {
        interpolateViridis: d3.interpolateViridis,
        interpolateTurbo: d3.interpolateTurbo,
        interpolateInferno: d3.interpolateInferno,
        interpolateMagma: d3.interpolateMagma,
        interpolateCividis: d3.interpolateCividis,
        interpolateWarm: d3.interpolateWarm,
      };
      const names = Object.keys(options);
      // the scale this example is about: two domain numbers, one interpolator
      const color = d3.scaleSequential(d3.extent(v.values) as [number, number], d3.interpolateViridis);
      const cell = Math.min((width - 90) / v.width, height / v.height);
      const ox = 12;
      const oy = (height - cell * v.height) / 2;

      function draw(name: string): void {
        color.interpolator(options[name] ?? d3.interpolateViridis);
        context.clearRect(0, 0, width, height);
        v.values.forEach((h, i) => {
          context.fillStyle = color(h);
          context.fillRect(ox + (i % v.width) * cell, oy + Math.floor(i / v.width) * cell, cell + 0.6, cell + 0.6);
        });
        // a colour bar: the domain, sampled
        const [lo, hi] = color.domain() as [number, number];
        const bx = width - 60;
        for (let y = 0; y < height - 40; y++) {
          context.fillStyle = color(hi - (y / (height - 40)) * (hi - lo));
          context.fillRect(bx, 20 + y, 14, 1.5);
        }
        context.fillStyle = '#9aa3b2';
        context.font = '11px system-ui';
        context.fillText(`${hi} m`, bx + 20, 28);
        context.fillText(`${lo} m`, bx + 20, height - 18);
        context.fillText(name.replace('interpolate', ''), ox, 12);
      }
      if (stage.bar) select(stage.bar, 'interpolator', names, 'interpolateViridis', draw);
      draw('interpolateViridis');
      stage.every(1800, (i) => stage.preview && draw(names[i % names.length]!));
    },
    { height: 400 },
  );

export default mount;
