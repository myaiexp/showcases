// One t, six interpolators chosen by d3.interpolate from the type of the end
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
      const fs = stage.preview ? 10 : 13;
      const short = (s: string): string => s.replace(/(\d+\.\d{2})\d+/g, '$1');
      const rows: { name: string; at: (t: number) => string; swatch?: (t: number) => string }[] = [
        { name: 'interpolateNumber(0, 100)', at: (t) => String(d3.interpolateNumber(0, 100)(t)).slice(0, 6) },
        { name: 'interpolateRound(0, 100)', at: (t) => String(d3.interpolateRound(0, 100)(t)) },
        { name: 'interpolate("steelblue", "#fa0")', at: (t) => d3.interpolate('steelblue', '#fa0')(t), swatch: (t) => d3.interpolate('steelblue', '#fa0')(t) },
        { name: 'interpolate("12px 4px", "30px 0px")', at: (t) => d3.interpolate('12px 4px', '30px 0px')(t) },
        { name: 'interpolateDate(2000, 2025)', at: (t) => d3.utcFormat('%Y-%m-%d')(d3.interpolateDate(new Date(Date.UTC(2000, 0, 1)), new Date(Date.UTC(2025, 6, 1)))(t)) },
        { name: 'interpolateArray([0,10], [8,2])', at: (t) => `[${d3.interpolateArray([0, 10], [8, 2])(t).map((v) => v.toFixed(1))}]` },
        { name: 'interpolateObject({x,y}, …)', at: (t) => { const o = d3.interpolateObject({ x: 0, y: 1 }, { x: 5, y: 0 })(t); return `{x: ${o.x.toFixed(2)}, y: ${o.y.toFixed(2)}}`; } },
      ];
      const rh = (height - 24) / rows.length;
      const g = svg.selectAll('g').data(rows).join('g').attr('transform', (_, i) => `translate(8,${14 + i * rh})`);
      g.append('text').attr('fill', '#7b8ca3').attr('font-size', fs - 1).attr('font-family', 'ui-monospace, monospace').text((d) => d.name);
      const val = g.append('text').attr('y', fs + 3).attr('fill', '#e9c46a').attr('font-size', fs + 1).attr('font-family', 'ui-monospace, monospace');
      const chip = g.append('rect').attr('x', width - 40).attr('y', -fs + 2).attr('width', 24).attr('height', rh - 8).attr('rx', 3).attr('fill', 'none');
      const bar = g.append('rect').attr('display', stage.preview ? 'none' : null).attr('y', rh - 10).attr('height', 3).attr('fill', '#4c9be8').attr('rx', 1.5);
      stage.own(d3.timer((ms) => {
        const t = d3.easeCubicInOut(0.5 - 0.5 * Math.cos(ms / 1100));
        val.text((d) => short(d.at(t)));
        chip.attr('fill', (d) => (d.swatch ? d.swatch(t) : 'none'));
        bar.attr('width', (width - 16) * t);
      }));
    },
    { height: 380 },
  );

export default mount;
