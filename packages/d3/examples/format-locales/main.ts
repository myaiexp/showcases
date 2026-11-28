// One amount counting up in five number locales built with formatLocale
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// formatLocale definitions: decimal point, group separator, group sizes, currency, numerals.
const locales = [
  { name: 'en-US', def: { decimal: '.', thousands: ',', grouping: [3], currency: ['$', ''] } },
  { name: 'fi-FI', def: { decimal: ',', thousands: ' ', grouping: [3], currency: ['', ' €'], minus: '−' } },
  { name: 'de-CH', def: { decimal: '.', thousands: '’', grouping: [3], currency: ['CHF ', ''] } },
  // Indian grouping: three digits, then twos. The last size in grouping repeats.
  { name: 'en-IN', def: { decimal: '.', thousands: ',', grouping: [3, 2], currency: ['₹', ''] } },
  {
    name: 'ar-EG',
    def: { decimal: '٫', thousands: '٬', grouping: [3], currency: ['', ' ج.م.'], numerals: ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] },
  },
] as const;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const rowH = (height - 24) / locales.length;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      svg.append('text').attr('x', 10).attr('y', 15).attr('fill', '#ffd166').attr('font-size', preview ? 10 : 13).text('locale.format("$,.2f")');

      const rows = locales.map((l, i) => {
        const format = d3.formatLocale(l.def as unknown as d3.FormatLocaleDefinition).format('$,.2f');
        const y = 24 + i * rowH + rowH * 0.68;
        svg.append('text').attr('x', 10).attr('y', y).attr('fill', 'currentColor').attr('font-size', preview ? 10 : 14).text(l.name);
        const text = svg
          .append('text')
          .attr('x', width - 10)
          .attr('y', y)
          .attr('text-anchor', 'end')
          .attr('fill', '#f2f2f2')
          .attr('font-size', preview ? 14 : 26)
          .attr('font-family', 'ui-monospace, monospace');
        return { format, text };
      });

      // Each step counts from the last amount to a new one; textTween formats every frame.
      let from = 0;
      const amounts = [1234567.891, -98765.4, 42, 31415926.53, 0.5, 7654321];
      function count(to: number): void {
        const i = d3.interpolateNumber(from, to);
        for (const r of rows) r.text.transition().duration(1400).ease(d3.easeCubicOut).textTween(() => (t) => r.format(i(t)));
        from = to;
      }
      count(amounts[0] ?? 0);
      stage.every(2600, (k) => count(amounts[k % amounts.length] ?? 0));
      stage.root.append(svg.node()!);
    },
    { height: 380 },
  );

export default mount;
