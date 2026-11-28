// Cubehelix interpolation, long way round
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
      let gamma = 1;
      const fs = stage.preview ? 10 : 13;
      const a = d3.cubehelix(300, 0.5, 0.0), b = d3.cubehelix(-240, 0.5, 1.0);

      function draw(): void {
        const rows: [string, (t: number) => string][] = [
          ['interpolateCubehelixDefault', d3.interpolateCubehelixDefault],
          ['interpolateCubehelix(a, b)', d3.interpolateCubehelix(a, b)],
          ['interpolateCubehelixLong(a, b)', d3.interpolateCubehelixLong(a, b)],
          [`interpolateCubehelix.gamma(${gamma.toFixed(1)})(a, b)`, d3.interpolateCubehelix.gamma(gamma)(a, b)],
          [`interpolateCubehelixLong.gamma(${gamma.toFixed(1)})(a, b)`, d3.interpolateCubehelixLong.gamma(gamma)(a, b)],
        ];
        context.clearRect(0, 0, width, height);
        const rh = (height - 8) / rows.length;
        context.font = `${fs - 1}px ui-monospace, monospace`;
        rows.forEach(([name, f], r) => {
          const y0 = 4 + r * rh;
          const w = width - 16;
          for (let x = 0; x < w; x++) {
            context.fillStyle = f(x / (w - 1));
            context.fillRect(8 + x, y0 + 13, 1.5, rh - 16);
          }
          context.fillStyle = '#9db4d0';
          context.fillText(name, 8, y0 + 10);
        });
      }
      draw();
      if (stage.bar) slider(stage.bar, 'gamma', [0.2, 4, 0.1], gamma, (v) => ((gamma = v), draw()));
      else stage.every(300, (i) => ((gamma = 0.3 + 3.2 * (0.5 + 0.5 * Math.sin(i / 6))), draw()));
    },
    { height: 340 },
  );

export default mount;
