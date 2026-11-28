// Axes redrawn in a transition as the domains change, with points moving too
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const m = { top: 14, right: 14, bottom: 28, left: 40 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const rnd = d3.randomNormal.source(d3.randomLcg(11));
      const pts = d3.range(60).map(() => [rnd(50, 18)(), rnd(50, 18)()] as [number, number]);
      const x = d3.scaleLinear([0, 100], [m.left, width - m.right]);
      const y = d3.scaleLinear([0, 100], [height - m.bottom, m.top]);
      const gx = svg.append('g').attr('transform', `translate(0,${height - m.bottom})`);
      const gy = svg.append('g').attr('transform', `translate(${m.left},0)`);
      const id = `clip-${Math.random().toString(36).slice(2)}`;
      svg.append('clipPath').attr('id', id).append('rect').attr('x', m.left).attr('y', m.top).attr('width', width - m.left - m.right).attr('height', height - m.top - m.bottom);
      const dots = svg.append('g').attr('clip-path', `url(#${id})`).attr('fill', '#4c9be8').attr('fill-opacity', 0.75);
      dots.selectAll('circle').data(pts).join('circle').attr('r', stage.preview ? 3 : 4.5);

      const views = [[0, 100, 0, 100], [30, 70, 30, 70], [-20, 120, 0, 100], [40, 60, 0, 200], [0, 100, 0, 100]];
      let k = 0;
      function go(): void {
        const v = views[k++ % views.length]!;
        x.domain([v[0]!, v[1]!]).nice();
        y.domain([v[2]!, v[3]!]).nice();
        const t = 1100;
        gx.transition().duration(t).call(d3.axisBottom(x).ticks(6));
        gy.transition().duration(t).call(d3.axisLeft(y).ticks(5));
        dots.selectAll<SVGCircleElement, [number, number]>('circle').transition().duration(t).attr('cx', (d) => x(d[0])).attr('cy', (d) => y(d[1]));
      }
      go();
      stage.every(1900, go);
      if (stage.bar) button(stage.bar, 'Next view', go);
    },
    { height: 380 },
  );

export default mount;
