// A month calendar in three timeFormatLocale locales, with %x, %c and parsing
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { enUS, esES, fiFI } from './locales.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      // Three locales built from definitions (locales.ts): the docs' en-US, Finnish and Spanish.
      const locales = [
        { name: 'en-US', locale: d3.timeFormatLocale(enUS) },
        { name: 'fi-FI', locale: d3.timeFormatLocale(fiFI) },
        { name: 'es-ES', locale: d3.timeFormatLocale(esES) },
      ];
      const shown = preview ? locales.slice(1, 3) : locales;
      const colW = width / shown.length;
      const cell = Math.min((colW - 20) / 7, preview ? 17 : 30);

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      const cols = shown.map((l, i) => {
        const g = svg.append('g').attr('transform', `translate(${i * colW + 10},0)`);
        if (!preview) g.append('text').attr('y', 14).attr('fill', 'currentColor').attr('font-size', 11).text(l.name);
        return { ...l, body: g.append('g'), title: l.locale.utcFormat('%B %Y'), weekday: l.locale.utcFormat('%a'), long: l.locale.utcFormat('%c'), short: l.locale.utcFormat('%x'), parse: l.locale.utcParse('%B %Y') };
      });

      function show(month: Date): void {
        const days = d3.utcDays(month, d3.utcMonth.offset(month, 1));
        const week0 = d3.utcSunday.count(d3.utcYear(month), month);
        for (const c of cols) {
          const top = preview ? 16 : 40;
          c.body.selectAll('*').remove();
          const title = c.title(month);
          c.body.append('text').attr('y', top).attr('fill', '#ffd166').attr('font-size', preview ? 11 : 16).attr('font-weight', 600).text(title);
          // The weekday initials of this locale, Sunday first, from its own %a.
          c.body.append('g')
            .selectAll('text')
            .data(d3.utcDays(d3.utcSunday(month), d3.utcDay.offset(d3.utcSunday(month), 7)))
            .join('text')
            .attr('x', (_, i) => i * cell + cell / 2)
            .attr('y', top + (preview ? 13 : 22))
            .attr('text-anchor', 'middle')
            .attr('fill', 'currentColor')
            .attr('font-size', preview ? 7 : 11)
            .text(c.weekday);
          c.body.append('g')
            .selectAll('text')
            .data(days)
            .join('text')
            .attr('x', (d) => d.getUTCDay() * cell + cell / 2)
            .attr('y', (d) => top + (preview ? 26 : 44) + (d3.utcSunday.count(d3.utcYear(d), d) - week0) * cell * 0.8)
            .attr('text-anchor', 'middle')
            .attr('fill', '#e6e6e6')
            .attr('font-size', preview ? 8 : 13)
            .text((d) => d.getUTCDate());
          // %x and %c in this locale, and the title parsed back with the same locale's utcParse.
          const back = c.parse(title);
          const lines = preview ? [c.short(month)] : [`%x  ${c.short(month)}`, `%c  ${c.long(month)}`, `utcParse("%B %Y")("${title}") → ${back ? back.toISOString().slice(0, 10) : 'null'}`];
          c.body.append('g')
            .selectAll('text')
            .data(lines)
            .join('text')
            .attr('y', (_, i) => height - (preview ? 6 : 52) + i * 18)
            .attr('fill', '#9aa3b2')
            .attr('font-size', preview ? 8 : 11)
            .text((d) => d);
        }
      }

      const months = d3.utcMonths(new Date(Date.UTC(2026, 0, 1)), new Date(Date.UTC(2027, 0, 1)));
      show(months[0] ?? new Date());
      stage.every(1800, (i) => show(months[i % months.length] ?? new Date()));
      stage.root.append(svg.node()!);
    },
    { height: 380 },
  );

export default mount;
