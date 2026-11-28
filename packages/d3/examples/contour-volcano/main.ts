// d3.contours over the volcano grid, one filled path per threshold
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
      // Grid units → pixels: scale the grid to fit, centred.
      const k = Math.min(width / gw, height / gh);
      const path = d3.geoPath(d3.geoIdentity().scale(k).translate([(width - gw * k) / 2, (height - gh * k) / 2]));
      const [lo, hi] = d3.extent(values) as [number, number];
      const color = d3.scaleSequential(d3.interpolateMagma).domain([lo, hi]);
      const g = svg.append('g').attr('stroke', '#0b0f14').attr('stroke-width', 0.4).attr('stroke-linejoin', 'round');
      const label = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#fff').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      let n = 10;

      function draw(): void {
        const contours = d3.contours().size([gw, gh]).thresholds(d3.ticks(lo, hi, n));
        const data = contours(values);
        label.text(stage.preview ? `thresholds(ticks(…, ${n})) → ${data.length}` : `contours().thresholds(ticks(${lo}, ${hi}, ${n}))  →  ${data.length} paths`);
        g.selectAll<SVGPathElement, d3.ContourMultiPolygon>('path').data(data, (d) => d.value).join('path').attr('d', path).attr('fill', (d) => color(d.value));
      }
      draw();
      if (stage.bar) slider(stage.bar, 'thresholds', [2, 40, 1], n, (v) => ((n = v), draw()));
      else stage.every(1200, (i) => ((n = [4, 8, 14, 24, 10][i % 5]!), draw()));
    },
    { height: 460 },
  );

export default mount;
