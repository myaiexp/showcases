// interpolateArray
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const fs = stage.preview ? 9 : 12;
      const pw = width / 3;
      const cap = (i: number, text: string) => svg.append('text').attr('x', i * pw + 6).attr('y', 14).attr('fill', '#9db4d0').attr('font-size', fs).attr('font-family', 'ui-monospace, monospace').text(text);
      cap(0, stage.preview ? 'Array' : 'interpolateArray');
      cap(1, stage.preview ? 'Object' : 'interpolateObject');
      cap(2, stage.preview ? 'Date' : 'interpolateDate');

      // 1. Arrays: two bar charts of different length; extra entries of the longer one are kept as is.
      const a = [3, 9, 4, 7, 2, 8];
      const b = [8, 2, 7, 3, 9, 4, 6, 5];
      const bars = svg.append('g').attr('transform', `translate(6,${height - 20})`);
      const barW = (pw - 14) / 8;
      const ya = d3.scaleLinear([0, 10], [0, -(height - 50)]);
      const barSel = bars.selectAll('rect').data(d3.range(8)).join('rect').attr('x', (i) => i * barW).attr('width', barW - 3).attr('fill', '#4c9be8').attr('rx', 2);

      // 2. Objects: position, radius and opacity of a disc along a path.
      const oa = { x: 0.15, y: 0.75, r: 8, fill: '#e76f51' };
      const ob = { x: 0.85, y: 0.3, r: 34, fill: '#4cc9a0' };
      const disc = svg.append('circle');
      svg.append('rect').attr('x', pw + 6).attr('y', 26).attr('width', pw - 12).attr('height', height - 56).attr('fill', 'none').attr('stroke', '#233044');

      // 3. Dates: a hand sweeping from one date to another, with the date printed.
      const d0 = new Date(Date.UTC(2024, 0, 1)), d1 = new Date(Date.UTC(2025, 0, 1));
      const clock = svg.append('g').attr('transform', `translate(${2.5 * pw},${height / 2 + 6})`);
      const cr = Math.min(pw / 2 - 12, height / 2 - 34);
      clock.append('circle').attr('r', cr).attr('fill', 'none').attr('stroke', '#2c3d55').attr('stroke-width', 2);
      clock.selectAll('line.m').data(d3.range(12)).join('line').attr('stroke', '#2c3d55').attr('y1', -cr + 2).attr('y2', -cr + 8).attr('transform', (i) => `rotate(${i * 30})`);
      const hand = clock.append('line').attr('stroke', '#e9c46a').attr('stroke-width', 3).attr('stroke-linecap', 'round').attr('y2', -cr + 8);
      const dateText = svg.append('text').attr('x', 2.5 * pw).attr('y', height - 8).attr('text-anchor', 'middle').attr('fill', '#e9c46a').attr('font-size', fs + 1).attr('font-family', 'ui-monospace, monospace');

      const arr = d3.interpolateArray(a, b), obj = d3.interpolateObject(oa, ob), date = d3.interpolateDate(d0, d1);
      stage.own(d3.timer((ms) => {
        const t = d3.easeCubicInOut(0.5 - 0.5 * Math.cos(ms / 1200));
        const v = arr(t);
        barSel.attr('opacity', (i) => (i < a.length ? 1 : 0.35 + 0.65 * t)).attr('y', (i) => ya(v[i] ?? 0)).attr('height', (i) => -ya(v[i] ?? 0));
        const o = obj(t) as typeof oa;
        disc.attr('cx', pw + 6 + o.x * (pw - 12)).attr('cy', 26 + o.y * (height - 56)).attr('r', o.r).attr('fill', o.fill);
        const dd = date(t);
        hand.attr('transform', `rotate(${(+dd - +d0) / (+d1 - +d0) * 360 * 1})`);
        dateText.text(d3.utcFormat('%b %-d, %Y')(dd));
      }));
    },
    { height: 280 },
  );

export default mount;
