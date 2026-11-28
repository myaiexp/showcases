// brushY: a value range on a histogram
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
      const m = { t: 24, r: 12, b: 12, l: 40 };
      const normal = d3.randomNormal.source(d3.randomLcg(41))(50, 14);
      const gamma = d3.randomGamma.source(d3.randomLcg(42))(3, 8);
      const sample = [...d3.range(1400).map(() => normal()), ...d3.range(700).map(() => gamma())].filter((d) => d >= 0 && d <= 100);
      const y = d3.scaleLinear([0, 100], [height - m.b, m.t]);
      const bins = d3.bin().domain([0, 100]).thresholds(40)(sample);
      const x = d3.scaleLinear([0, d3.max(bins, (b) => b.length)!], [m.l, width - 110]);
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(8));
      const bars = svg.append('g').selectAll('rect').data(bins).join('rect').attr('x', m.l + 1).attr('y', (b) => y(b.x1!) + 0.5).attr('height', (b) => Math.max(0, y(b.x0!) - y(b.x1!) - 1)).attr('width', (b) => x(b.length) - m.l).attr('fill', '#667');
      const read = svg.append('text').attr('x', width - 100).attr('y', height / 2).attr('fill', '#fff').attr('font-size', 11).attr('font-family', 'monospace');
      const brush = d3.brushY<undefined>().extent([[m.l, m.t], [width - 110, height - m.b]]).on('brush end', ({ selection }) => {
        const s = selection as [number, number] | null;
        const [hi, lo] = s ? [y.invert(s[0]), y.invert(s[1])] : [100, 0];
        bars.attr('fill', (b) => (s && b.x1! > lo && b.x0! < hi ? '#80ed99' : '#667'));
        const inside = s ? sample.filter((d) => d >= lo && d <= hi) : sample;
        read.selectAll('tspan').data([`${lo.toFixed(0)} – ${hi.toFixed(0)}`, `n ${inside.length}`, `mean ${(d3.mean(inside) ?? 0).toFixed(1)}`, `${((100 * inside.length) / sample.length).toFixed(0)}% of data`]).join('tspan').attr('x', width - 100).attr('dy', (_, i) => (i ? '1.4em' : 0)).text((d) => d);
      });
      const gb = svg.append('g').call(brush);
      gb.select('.selection').attr('fill', '#80ed99').attr('fill-opacity', 0.2).attr('stroke', '#80ed99');
      stage.own(d3.timer((t) => {
        if (stage.bar && t > 800) return;
        const c = 50 + 30 * Math.sin(t / 1500);
        gb.call(brush.move, [y(c + 12), y(c - 12)]);
      }));
    },
    { height: 380 },
  );

export default mount;
