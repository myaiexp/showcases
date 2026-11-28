// Every easing, in, out and in-out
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
      type Ease = (t: number) => number;
      const families: [string, Ease, Ease, Ease][] = [
        ['Linear', d3.easeLinear, d3.easeLinear, d3.easeLinear], ['Quad', d3.easeQuadIn, d3.easeQuadOut, d3.easeQuadInOut], ['Cubic', d3.easeCubicIn, d3.easeCubicOut, d3.easeCubicInOut],
        ['Poly', d3.easePolyIn, d3.easePolyOut, d3.easePolyInOut], ['Sin', d3.easeSinIn, d3.easeSinOut, d3.easeSinInOut], ['Exp', d3.easeExpIn, d3.easeExpOut, d3.easeExpInOut],
        ['Circle', d3.easeCircleIn, d3.easeCircleOut, d3.easeCircleInOut], ['Elastic', d3.easeElasticIn, d3.easeElasticOut, d3.easeElasticInOut], ['Back', d3.easeBackIn, d3.easeBackOut, d3.easeBackInOut],
        ['Bounce', d3.easeBounceIn, d3.easeBounceOut, d3.easeBounceInOut],
      ];
      const cols = 5;
      const rows = 2;
      const cw = width / cols;
      const ch = height / rows;
      const pad = 12;
      const ts = d3.range(0, 1.0001, 0.01);
      const color = d3.scaleSequential(d3.interpolateRainbow).domain([0, families.length]);
      const cells = svg.selectAll('g').data(families).join('g').attr('transform', (_, i) => `translate(${(i % cols) * cw},${Math.floor(i / cols) * ch})`);
      const x = d3.scaleLinear([0, 1], [pad, cw - pad]);
      const y = d3.scaleLinear([-0.5, 1.5], [ch - 24, 18]);
      cells.append('rect').attr('x', 2).attr('y', 2).attr('width', cw - 4).attr('height', ch - 4).attr('rx', 4).attr('fill', '#ffffff08');
      cells.append('text').attr('x', 8).attr('y', 14).attr('fill', 'currentColor').attr('font-size', stage.preview ? 8 : 11).text((d) => `ease${d[0]}`);
      cells.append('line').attr('x1', pad).attr('x2', cw - pad).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', '#ffffff25');
      cells.append('line').attr('x1', pad).attr('x2', cw - pad).attr('y1', y(1)).attr('y2', y(1)).attr('stroke', '#ffffff25');
      const kinds = stage.preview ? [3] : [1, 2, 3];
      kinds.forEach((k, ki) => {
        cells.append('path').attr('fill', 'none').attr('stroke', (_, i) => color(i)).attr('stroke-opacity', ki === kinds.length - 1 ? 1 : 0.4).attr('stroke-width', 1.8)
          .attr('stroke-dasharray', ki === 0 && kinds.length > 1 ? '3 3' : null).attr('d', (d) => d3.line<number>().x((t) => x(t)).y((t) => y((d[k] as Ease)(t)))(ts));
      });
      const dots = cells.append('circle').attr('r', 4).attr('fill', '#fff');
      const rail = cells.append('circle').attr('r', 3).attr('fill', (_, i) => color(i)).attr('cy', ch - 8);
      // one pass of the eased value every 2.4 s: the same t drives every dot
      stage.own(d3.timer((el) => {
        const t = (el % 2400) / 2400;
        dots.attr('cx', x(t)).attr('cy', (d) => y(d[3](t)));
        rail.attr('cx', (d) => x(d[3](t)));
      }));
      if (stage.bar) void 0;
    },
    { height: 340 },
  );

export default mount;
