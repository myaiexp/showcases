// The current time through eighteen timeFormat specifiers, redrawn every frame
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const specs = [
  '%H:%M:%S.%L', '%I:%M %p', '%A', '%a %e %b', '%B %-d, %Y', '%x', '%X', '%c',
  '%Y-%m-%d', '%j', 'week %U (Sun) / %W (Mon)', 'ISO %G-W%V-%u', 'Q%q', '%Q', '%s', '%Z', '%y', '%%',
];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const shown = preview ? specs.slice(0, 8) : specs;
      const cols = preview ? 1 : 2;
      const rowsPer = Math.ceil(shown.length / cols);
      const rowH = (height - 52) / rowsPer;
      // Each specifier compiles once into a formatter function.
      const formats = shown.map((s) => ({ spec: s, format: d3.timeFormat(s) }));

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]).attr('font-family', 'ui-monospace, monospace');
      const big = svg
        .append('text')
        .attr('x', width / 2)
        .attr('y', preview ? 30 : 38)
        .attr('text-anchor', 'middle')
        .attr('fill', '#ffd166')
        .attr('font-size', preview ? 24 : 34);
      const row = svg
        .selectAll('g')
        .data(formats)
        .join('g')
        .attr('transform', (_, i) => `translate(${(Math.floor(i / rowsPer) * width) / cols + 10},${52 + (i % rowsPer) * rowH + rowH * 0.7})`);
      row.append('text').attr('fill', '#7cc4ff').attr('font-size', preview ? 9 : 13).text((d) => `"${d.spec}"`);
      const out = row.append('text').attr('x', preview ? 100 : 250).attr('fill', '#e6e6e6').attr('font-size', preview ? 9 : 13);

      // A timer redraws every frame, so the milliseconds run.
      stage.own(
        d3.timer(() => {
          const now = new Date();
          big.text(d3.timeFormat('%H:%M:%S')(now));
          out.text((d) => d.format(now));
        }),
      );
      stage.root.append(svg.node()!);
    },
    { height: 460 },
  );

export default mount;
