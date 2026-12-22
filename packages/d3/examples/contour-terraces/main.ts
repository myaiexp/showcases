// One contours.contour(values, level) per level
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
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const [lo, hi] = d3.extent(values) as [number, number];
      const levels = d3.range(Math.ceil(lo / 5) * 5, hi, 5);
      const contours = d3.contours().size([gw, gh]);
      const layers = levels.map((v) => contours.contour(values, v));
      const color = d3.scaleSequential(d3.interpolateYlOrBr).domain([lo - 30, hi]);
      const g = svg.append('g');
      const sel = g.selectAll('path').data(layers).join('path').attr('stroke', '#1a1209').attr('stroke-width', 0.5).attr('stroke-linejoin', 'round').attr('fill', (d) => color(d.value));
      let tilt = 0.6, rise = 1.1;
      // geoTransform lets a function of x and y stand in for a projection: a tilted plane with a height offset.
      function draw(): void {
        const s = Math.min(width / gw, (height * 0.9) / (gh * tilt + (hi - lo) * rise * 0.35)) * 0.96;
        sel.attr('d', (d) => {
          const lift = (d.value - lo) * rise * 0.35 * s;
          const t = d3.geoTransform({
            point(x, y) {
              this.stream.point(width / 2 + (x - gw / 2) * s, height * 0.92 - (gh - y) * tilt * s - lift);
            },
          });
          return d3.geoPath(t)(d);
        });
      }
      draw();
      svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace').text(`${layers.length} × contours.contour(values, level)`);
      if (stage.bar) {
        slider(stage.bar, 'tilt', [0.15, 1, 0.01], tilt, (v) => ((tilt = v), draw()));
        slider(stage.bar, 'height', [0.2, 4, 0.05], rise, (v) => ((rise = v), draw()));
      } else {
        stage.own(d3.timer((ms) => {
          tilt = 0.55 + 0.3 * Math.sin(ms / 1400);
          rise = 1.5 + 0.8 * Math.sin(ms / 2300);
          draw();
        }));
      }
    },
    { height: 460 },
  );

export default mount;
