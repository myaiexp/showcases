// The docs' format specifiers on a changing number, decoded by formatSpecifier
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

// The specifiers the d3-format page opens with, plus a few of its type examples.
const specifiers = ['.1f', '.0%', '($.2f', '+20', '.^20', '.2s', '~s', '#x', ',.2r', '.2', 'e', ',d', '08.3f', '#b'];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const rows = preview ? specifiers.slice(0, 7) : specifiers;
      const rowH = (height - 26) / rows.length;
      const fs = preview ? 10 : 13;

      // formatSpecifier parses a specifier into its fields; only the ones it sets are listed.
      const decode = (spec: string): string => {
        const s = d3.formatSpecifier(spec);
        const parts = [
          s.fill !== ' ' || s.align !== '>' ? `fill "${s.fill}" align ${s.align}` : '',
          s.sign !== '-' ? `sign ${s.sign}` : '',
          s.symbol ? `symbol ${s.symbol}` : '',
          s.zero ? 'zero' : '',
          s.width !== undefined ? `width ${s.width}` : '',
          s.comma ? 'comma' : '',
          s.precision !== undefined ? `precision ${s.precision}` : '',
          s.trim ? 'trim' : '',
          s.type ? `type ${s.type}` : 'type none',
        ];
        return parts.filter(Boolean).join(' · ');
      };

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]).attr('font-size', fs);
      const header = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#ffd166');
      const row = svg
        .selectAll('g')
        .data(rows)
        .join('g')
        .attr('transform', (_, i) => `translate(0,${26 + i * rowH + rowH * 0.7})`);
      row.append('text').attr('x', 8).attr('fill', '#7cc4ff').attr('xml:space', 'preserve').text((d) => `"${d}"`);
      const out = row
        .append('text')
        .attr('x', preview ? 70 : 110)
        .attr('fill', '#f0f0f0')
        .attr('xml:space', 'preserve');
      if (!preview) row.append('text').attr('x', 340).attr('fill', 'currentColor').attr('opacity', 0.75).text(decode);

      // The same specifiers on a number that changes: negative, tiny, huge, a fraction.
      const values = [-3.5, 0.123, 42, 48879, 4223, 42e6, 0.0042, 1500];
      function show(v: number): void {
        header.text(`d3.format(specifier)(${v})`);
        out.text((spec) => d3.format(spec)(v));
      }
      show(values[0] ?? 0);
      stage.every(preview ? 1500 : 2200, (i) => show(values[i % values.length] ?? 0));
      stage.root.append(svg.node()!);
    },
    { height: 460 },
  );

export default mount;
