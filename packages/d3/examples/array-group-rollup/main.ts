// RIAA revenue summarised with group / rollup / flatRollup / groupSort
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { riaa } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const modes = ['group: row count', 'rollup: sum', 'rollup: mean', 'flatRollup: group × decade', 'groupSort: by peak'] as const;
type Mode = (typeof modes)[number];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const rows = await riaa();
      const { width, height } = stage;
      const m = { t: 24, r: 12, b: 26, l: stage.preview ? 70 : 110 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const label = svg.append('text').attr('x', 8).attr('y', 15).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const gx = svg.append('g').attr('transform', `translate(0,${height - m.b})`);
      const bars = svg.append('g');
      const color = d3.scaleOrdinal(d3.schemeTableau10);

      function draw(mode: Mode): void {
        let entries: [string, number][];
        if (mode === 'group: row count') entries = Array.from(d3.group(rows, (d) => d.group), ([k, v]) => [k, v.length]);
        else if (mode === 'rollup: sum') entries = Array.from(d3.rollup(rows, (v) => d3.sum(v, (d) => d.revenue), (d) => d.group));
        else if (mode === 'rollup: mean') entries = Array.from(d3.rollup(rows, (v) => d3.mean(v, (d) => d.revenue)!, (d) => d.group));
        else if (mode === 'flatRollup: group × decade') {
          // flatRollup returns rows [group, decade, value]: fold the decades into one label per bar.
          entries = d3.flatRollup(rows, (v) => d3.sum(v, (d) => d.revenue), (d) => d.group, (d) => Math.floor(d.year.getUTCFullYear() / 10) * 10).filter((d) => d[1] >= 1990).map((d) => [`${d[0]} ${d[1]}s`, d[2]]);
        } else {
          const order = d3.groupSort(rows, (v) => -d3.max(v, (d) => d.revenue)!, (d) => d.group);
          const peak = d3.rollup(rows, (v) => d3.max(v, (d) => d.revenue)!, (d) => d.group);
          entries = order.map((k) => [k, peak.get(k)!]);
        }
        if (mode !== 'groupSort: by peak') entries.sort((a, b) => d3.descending(a[1], b[1]));
        entries = entries.slice(0, stage.preview ? 7 : 14);
        const y = d3.scaleBand(entries.map((e) => e[0]), [m.t, height - m.b]).padding(0.15);
        const x = d3.scaleLinear([0, d3.max(entries, (e) => e[1])!], [m.l, width - m.r]);
        label.text(`d3.${mode.split(':')[0]}(rows, …)`);
        gx.transition().duration(500).call(d3.axisBottom(x).ticks(4, '~s'));
        bars.selectAll<SVGGElement, [string, number]>('g').data(entries, (d) => d[0]).join((e) => {
          const g = e.append('g').attr('transform', (d) => `translate(0,${y(d[0])})`);
          g.append('rect').attr('x', m.l).attr('height', y.bandwidth()).attr('width', 0).attr('rx', 2);
          g.append('text').attr('x', m.l - 5).attr('y', y.bandwidth() / 2).attr('dy', '0.35em').attr('text-anchor', 'end').attr('fill', 'currentColor').attr('font-size', 10);
          return g;
        }).each(function (d) {
          const g = d3.select(this);
          g.transition().duration(500).attr('transform', `translate(0,${y(d[0])})`);
          g.select('rect').attr('fill', color(d[0].split(' ')[0]!)).transition().duration(500).attr('height', y.bandwidth()).attr('width', x(d[1]) - m.l);
          g.select('text').text(d[0].slice(0, stage.preview ? 12 : 18)).attr('y', y.bandwidth() / 2);
        });
      }
      draw(modes[1]);
      if (stage.bar) select(stage.bar, 'function', modes, modes[1], draw);
      else stage.every(1800, (i) => draw(modes[(i + 1) % modes.length]!));
    },
    { height: 440 },
  );

export default mount;
