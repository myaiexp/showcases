// One colour pair through seven interpolators
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const pairs = { 'orange → blue': ['#ff8a1f', '#2563eb'], 'red → violet': ['#ef4444', '#8b5cf6'], 'yellow → teal': ['#facc15', '#0d9488'], 'green → magenta': ['#22c55e', '#d946ef'] } as const;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { context } = stage.canvas();
      let pair: keyof typeof pairs = 'orange → blue';
      const fs = stage.preview ? 10 : 13;

      function draw(): void {
        const [a, b] = pairs[pair];
        const rows: [string, (t: number) => string][] = [
          ['interpolateRgb', d3.interpolateRgb(a, b)],
          ['interpolateHsl', d3.interpolateHsl(a, b)],
          ['interpolateHslLong', d3.interpolateHslLong(a, b)],
          ['interpolateLab', d3.interpolateLab(a, b)],
          ['interpolateHcl', d3.interpolateHcl(a, b)],
          ['interpolateHclLong', d3.interpolateHclLong(a, b)],
          ['interpolateHue → hsl(h, 80%, 55%)', (t) => d3.hsl(d3.interpolateHue(d3.hsl(a).h, d3.hsl(b).h)(t), 0.8, 0.55).formatHex()],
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
      const names = Object.keys(pairs) as (keyof typeof pairs)[];
      if (stage.bar) select(stage.bar, 'colours', names, pair, (v) => ((pair = v), draw()));
      else stage.every(1500, (i) => ((pair = names[i % names.length]!), draw()));
    },
    { height: 380 },
  );

export default mount;
