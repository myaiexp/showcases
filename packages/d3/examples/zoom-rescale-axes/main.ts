// zoom with transform.rescaleX and rescaleY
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
      const m = { t: 14, r: 14, b: 28, l: 40 };
      const normal = d3.randomNormal.source(d3.randomLcg(14))(0, 1);
      const pts = d3.range(300).map((i) => ({ x: normal() * 2 + (i % 3) * 3, y: normal() * 1.5 - (i % 3) * 1.5, c: i % 3 }));
      const x0 = d3.scaleLinear([-8, 14], [m.l, width - m.r]);
      const y0 = d3.scaleLinear([-8, 5], [height - m.b, m.t]);
      const clip = svg.append('defs').append('clipPath').attr('id', 'clip-rs').append('rect').attr('x', m.l).attr('y', m.t).attr('width', width - m.l - m.r).attr('height', height - m.t - m.b);
      void clip;
      const gx = svg.append('g').attr('transform', `translate(0,${height - m.b})`);
      const gy = svg.append('g').attr('transform', `translate(${m.l},0)`);
      const color = d3.scaleOrdinal([0, 1, 2], ['#4cc9f0', '#f72585', '#ffd60a']);
      const dots = svg.append('g').attr('clip-path', 'url(#clip-rs)').selectAll('circle').data(pts).join('circle').attr('r', 3.6).attr('fill', (d) => color(d.c)).attr('fill-opacity', 0.75);
      const grid = svg.append('g').attr('clip-path', 'url(#clip-rs)').attr('stroke', '#ffffff12');
      void grid;
      const zoom = d3.zoom<SVGSVGElement, undefined>().scaleExtent([1, 30]).extent([[m.l, m.t], [width - m.r, height - m.b]]).translateExtent([[m.l, m.t], [width - m.r, height - m.b]])
        .on('zoom', (event) => {
          const x = event.transform.rescaleX(x0);      // new scales for this view; x0 and y0 stay untouched
          const y = event.transform.rescaleY(y0);
          gx.call(d3.axisBottom(x).ticks(6));
          gy.call(d3.axisLeft(y).ticks(5));
          dots.attr('cx', (d) => x(d.x)).attr('cy', (d) => y(d.y));
        });
      svg.call(zoom).call(zoom.transform, d3.zoomIdentity);
      if (stage.preview) {
        const tour = [d3.zoomIdentity.translate(-width * 0.9, -height * 0.5).scale(3), d3.zoomIdentity.translate(-width * 1.3, -height * 1.2).scale(5), d3.zoomIdentity];
        stage.every(2400, (i) => void svg.transition().duration(1800).call(zoom.transform, tour[i % tour.length]!));
      }
    },
    { height: 380 },
  );

export default mount;
