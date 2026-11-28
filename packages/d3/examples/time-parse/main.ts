// Strings through utcParse and isoParse: a Date, rolled over, or null
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Each case: a parser built from a specifier, and inputs that fit it or do not.
const cases: { call: string; parse: (s: string) => Date | null; inputs: string[] }[] = [
  { call: 'utcParse("%Y-%m-%d")', parse: d3.utcParse('%Y-%m-%d'), inputs: ['2024-02-29', '2023-02-29', '24-02-29'] },
  { call: 'utcParse("%b %d")', parse: d3.utcParse('%b %d'), inputs: ['Jun 15', 'June 15', 'Jun 5'] },
  { call: 'utcParse("%d/%m/%Y %H:%M")', parse: d3.utcParse('%d/%m/%Y %H:%M'), inputs: ['31/12/1999 23:59', '12/31/1999 23:59'] },
  { call: 'utcParse("%Y-W%V-%u")', parse: d3.utcParse('%Y-W%V-%u'), inputs: ['2026-W01-1', '2026-W53-1'] },
  { call: 'utcParse("%s")', parse: d3.utcParse('%s'), inputs: ['1700000000'] },
  { call: 'isoParse', parse: d3.isoParse, inputs: ['2023-05-31T18:17:36.788Z', '31 May 2023'] },
];
const rows = cases.flatMap((c) => c.inputs.map((input) => ({ call: c.call, input, parse: c.parse })));
const show = d3.utcFormat('%a %-d %b %Y %H:%M UTC');

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const rowH = (height - 6) / rows.length;
      const fs = preview ? 7.5 : 13;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]).attr('font-family', 'ui-monospace, monospace').attr('font-size', fs);
      const row = svg
        .selectAll('g')
        .data(rows)
        .join('g')
        .attr('transform', (_, i) => `translate(8,${6 + i * rowH + rowH * 0.7})`);
      if (!preview) row.append('text').attr('fill', '#7cc4ff').text((d) => d.call);
      row
        .append('text')
        .attr('x', preview ? 0 : 290)
        .attr('fill', '#e6e6e6')
        .text((d) => JSON.stringify(d.input));
      const result = row.append('text').attr('x', preview ? 128 : 560);

      // Results appear one row at a time; null (the string did not match the pattern) is red.
      const reveal = (): void => {
        result.text('').attr('opacity', 0);
        result
          .transition()
          .delay((_, i) => 250 + i * 160)
          .duration(200)
          .attr('opacity', 1)
          .attr('fill', (d) => (d.parse(d.input) ? '#9be38a' : '#ef6f6c'))
          .text((d) => {
            const date = d.parse(d.input);
            return date ? `→ ${show(date)}` : '→ null';
          });
      };
      reveal();
      stage.every(4800, reveal);
      stage.root.append(svg.node()!);
    },
    { height: 420 },
  );

export default mount;
