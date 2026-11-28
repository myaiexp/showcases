// curveMonotone against overshooting splines
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { toggle } from '../../shared/controls.ts';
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
      const m = { t: 30, b: 20, l: 24, r: 14 };
      const data = [1, 1, 1, 4, 4, 4.2, 4.3, 8, 8, 8, 8.2, 3, 3, 3];
      const x = d3.scaleLinear([0, data.length - 1], [m.l, width - m.r]);
      const y = d3.scaleLinear([0, 10], [height - m.b, m.t]);
      const kinds: [string, d3.CurveFactory, string][] = [
        ['curveNatural', d3.curveNatural, '#f72585'], ['curveCatmullRom.alpha(0)', d3.curveCatmullRom.alpha(0), '#ffd60a'], ['curveBasis', d3.curveBasis, '#80ed99'], ['curveMonotoneX', d3.curveMonotoneX, '#4cc9f0'],
      ];
      svg.append('g').attr('stroke', '#ffffff18').selectAll('line').data([1, 4, 8]).join('line').attr('x1', m.l).attr('x2', width - m.r).attr('y1', (d) => y(d)).attr('y2', (d) => y(d));
      const paths = svg.append('g').attr('fill', 'none').attr('stroke-width', 2.5).selectAll('path').data(kinds).join('path').attr('stroke', (d) => d[2])
        .attr('d', (d) => d3.line<number>().x((_, i) => x(i)).y((v) => y(v)).curve(d[1])(data));
      svg.append('g').selectAll('circle').data(data).join('circle').attr('r', 3).attr('fill', '#fff').attr('cx', (_, i) => x(i)).attr('cy', (v) => y(v));
      const legend = svg.append('g').attr('transform', `translate(${m.l},14)`);
      kinds.forEach((k, i) => legend.append('text').attr('x', i * (width / 4.4)).attr('fill', k[2]).attr('font-size', stage.preview ? 7 : 11).text(stage.preview ? '●' : `● ${k[0].replace('curve', '')}`));
      const show = (on: boolean[]): void => void paths.transition().duration(300).attr('stroke-opacity', (_, i) => (on[i] ? 1 : 0.1));
      if (stage.bar) kinds.forEach((k, i) => toggle(stage.bar!, k[0], true, (v) => { flags[i] = v; show(flags); }));
      const flags = kinds.map(() => true);
      stage.every(1500, (i) => show(kinds.map((_, k) => stage.bar ? flags[k]! : k === i % kinds.length || k === 3)));
    },
    { height: 340 },
  );

export default mount;
