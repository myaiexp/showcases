// line with a canvas context
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { context } = stage.canvas();
      const lines = stage.preview ? 40 : 120;
      const n = 40;
      const x = d3.scaleLinear([0, n - 1], [0, width]);
      const color = d3.scaleSequential(d3.interpolateRainbow).domain([0, lines]);
      // the point of the example: the generator draws straight into the canvas context
      const line = d3.line<number>().x((_, i) => x(i)).curve(d3.curveBasis).context(context);
      stage.own(d3.timer((t) => {
        context.globalCompositeOperation = 'source-over';
        context.fillStyle = '#0b0b14';
        context.fillRect(0, 0, width, height);
        context.globalCompositeOperation = 'lighter';
        context.lineWidth = 1.2;
        for (let l = 0; l < lines; l++) {
          line.y((_, i) => height / 2 + Math.sin(i / 5 + t / 900 + l * 0.07) * height * 0.28 * Math.sin(l / lines * Math.PI) + Math.sin(i * 0.9 + t / 300 + l) * 6);
          context.beginPath();
          line(d3.range(n));
          context.strokeStyle = d3.color(color(l))!.copy({ opacity: 0.35 }).formatRgb();
          context.stroke();
        }
      }));
    },
    { height: 380 },
  );

export default mount;
