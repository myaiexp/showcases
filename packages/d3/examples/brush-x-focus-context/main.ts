// brushX: focus and context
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
      const m = { l: 36, r: 12 };
      const ctxH = Math.max(46, height * 0.2);
      const focusH = height - ctxH - 70;
      const normal = d3.randomNormal.source(d3.randomLcg(3))(0, 1);
      let v = 50;
      const data = d3.range(500).map((i) => ({ t: new Date(2020, 0, 1 + i), v: (v = Math.max(5, v + normal() * 3.5 + Math.sin(i / 20))) }));
      const x = d3.scaleTime(d3.extent(data, (d) => d.t) as [Date, Date], [m.l, width - m.r]);
      const x2 = x.copy();
      const y = d3.scaleLinear([0, d3.max(data, (d) => d.v)! * 1.05], [focusH + 10, 14]);
      const y2 = d3.scaleLinear(y.domain(), [ctxH, 2]);
      const clip = svg.append('defs').append('clipPath').attr('id', 'clip-bx').append('rect').attr('x', m.l).attr('y', 0).attr('width', width - m.l - m.r).attr('height', focusH + 14);
      void clip;
      const area = d3.area<{ t: Date; v: number }>().curve(d3.curveMonotoneX).y0(focusH + 10).y1((d) => y(d.v));
      const focusPath = svg.append('path').attr('clip-path', 'url(#clip-bx)').attr('fill', '#4cc9f0').attr('fill-opacity', 0.35).attr('stroke', '#4cc9f0');
      const xAxis = svg.append('g').attr('transform', `translate(0,${focusH + 10})`);
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4));
      const ctxG = svg.append('g').attr('transform', `translate(0,${height - ctxH - 22})`);
      ctxG.append('path').datum(data).attr('fill', '#ffffff30').attr('d', d3.area<{ t: Date; v: number }>().x((d) => x2(d.t)).y0(ctxH).y1((d) => y2(d.v)).curve(d3.curveMonotoneX));
      ctxG.append('g').attr('transform', `translate(0,${ctxH})`).call(d3.axisBottom(x2).ticks(width < 500 ? 4 : 8));
      const draw = (s: [number, number] | null): void => {
        x.domain(s ? s.map(x2.invert) : x2.domain());
        area.x((d) => x(d.t));
        focusPath.attr('d', area(data));
        xAxis.call(d3.axisBottom(x).ticks(width < 500 ? 4 : 7));
      };
      const brush = d3.brushX<undefined>().extent([[m.l, 0], [width - m.r, ctxH]]).on('brush end', ({ selection }) => draw(selection as [number, number] | null));
      const gb = ctxG.append('g').call(brush);
      gb.select('.selection').attr('fill', '#4cc9f0').attr('fill-opacity', 0.25).attr('stroke', '#4cc9f0');
      const W = width - m.l - m.r;
      gb.call(brush.move, [m.l + W * 0.2, m.l + W * 0.4]);
      stage.own(d3.timer((t) => {
        if (stage.bar) return;
        const c = 0.5 + 0.38 * Math.sin(t / 2600);
        gb.call(brush.move, [m.l + W * (c - 0.12), m.l + W * (c + 0.12)]);
      }));
    },
    { height: 380 },
  );

export default mount;
