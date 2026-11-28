// Cyclical colour: rainbow and sinebow
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3
        .create('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', [0, 0, width, height])
        .attr('font-family', 'system-ui, sans-serif')
        .attr('font-size', stage.preview ? 10 : 12);
      stage.root.append(svg.node()!);
      const R = width / 4 - 10;
      const n = 120;
      const wheels: [string, (t: number) => string, number][] = [
        ['interpolateRainbow', d3.interpolateRainbow, width * 0.27],
        ['interpolateSinebow', d3.interpolateSinebow, width * 0.73],
      ];
      const r = Math.min(R, height / 2 - 24);
      const arc = d3.arc<number>().innerRadius(r * 0.55).outerRadius(r).startAngle((i) => (i / n) * 2 * Math.PI).endAngle((i) => ((i + 1.5) / n) * 2 * Math.PI);
      const g = svg.selectAll('g').data(wheels).join('g').attr('transform', (d) => `translate(${d[2]},${height / 2 + 6})`);
      const discs = g.append('g');
      discs.selectAll('path').data(d3.range(n)).join('path').attr('d', (i) => arc(i)).attr('fill', 'none');
      g.append('text').attr('y', -r - 8).attr('text-anchor', 'middle').attr('fill', 'currentColor').attr('font-size', stage.preview ? 9 : 12).text((d) => d[0]);
      // lightness read-out inside the hole: a small line of the wheel's luminance
      stage.own(d3.timer((t) => {
        g.each(function (d, k) {
          const turn = (t / 6000) * (k ? -1 : 1);
          d3.select(this).selectAll<SVGPathElement, number>('path').attr('fill', (i) => d[1]((i / n + turn) % 1 < 0 ? ((i / n + turn) % 1) + 1 : (i / n + turn) % 1));
        });
      }));
    },
    { height: 340 },
  );

export default mount;
