// interpolateRgb at several gammas, and the two RGB B-spline interpolators
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const pairs = { 'red → green': ['#ff2d2d', '#1fd15a'], 'blue → yellow': ['#2d4dff', '#ffd22d'], 'cyan → magenta': ['#22d3ee', '#e83fcb'], 'white → black': ['#ffffff', '#000000'] } as const;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { context } = stage.canvas();
      let pair: keyof typeof pairs = 'red → green';
      const fs = stage.preview ? 10 : 13;

      function draw(): void {
        const [a, b] = pairs[pair];
        const mid = d3.interpolateRgb(a, b)(0.5);
        const rows: [string, (t: number) => string][] = [
          ['interpolateRgb(a, b)', d3.interpolateRgb(a, b)],
          ['interpolateRgb.gamma(1.5)', d3.interpolateRgb.gamma(1.5)(a, b)],
          ['interpolateRgb.gamma(2.2)', d3.interpolateRgb.gamma(2.2)(a, b)],
          ['interpolateRgb.gamma(3)', d3.interpolateRgb.gamma(3)(a, b)],
          ['interpolateRgbBasis([a, mid, b])', d3.interpolateRgbBasis([a, mid, b])],
          ['interpolateRgbBasisClosed([a, mid, b])', d3.interpolateRgbBasisClosed([a, mid, b])],
        ];
        context.clearRect(0, 0, width, height);
        const rh = (height - 8) / rows.length;
        context.font = `${fs - 1}px ui-monospace, monospace`;
        rows.forEach(([name, f], r) => {
          const y0 = 4 + r * rh;
          for (let x = 0; x < width - 16; x++) {
            context.fillStyle = f(x / (width - 17));
            context.fillRect(8 + x, y0 + 14, 1.5, rh - 18);
          }
          context.fillStyle = '#9db4d0';
          context.fillText(name, 8, y0 + 10);
        });
      }
      draw();
      if (stage.bar) select(stage.bar, 'colours', Object.keys(pairs) as (keyof typeof pairs)[], pair, (v) => ((pair = v), draw()));
      else stage.every(1500, (i) => ((pair = (Object.keys(pairs) as (keyof typeof pairs)[])[i % 4]!), draw()));
    },
    { height: 380 },
  );

export default mount;
