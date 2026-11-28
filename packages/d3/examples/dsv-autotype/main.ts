// CSV parsed by csvParse with autoType, joined into a table of typed cells
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

// The docs' autoType sample, plus columns that exercise each inference rule.
const sample = `Year,Make,Model,Length,Used,Sold,Code
1997,Ford,E350,2.34,true,1997-04-01,08904
2000,Mercury,Cougar,2.38,false,2000-06-15T12:30Z,$1.00
1999,Chevy,"Venture ""Extended""",,NaN,1999-12-31,32px`;

const typeOf = (v: unknown): string =>
  v === null ? 'null' : v instanceof Date ? 'Date' : Number.isNaN(v) ? 'NaN' : typeof v;
const color: Record<string, string> = { number: '#7cc4ff', string: '#9be38a', boolean: '#ffd166', Date: '#d4a5ff', null: '#888', NaN: '#ef6f6c' };
const show = (v: unknown): string => (v instanceof Date ? v.toISOString().replace(':00.000Z', 'Z') : String(v));

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { preview } = stage;
      stage.root.classList.add('dsv-box');
      const source = d3.select(stage.root).append(preview ? 'pre' : 'textarea').attr('class', 'src').attr('spellcheck', 'false');
      const table = d3.select(stage.root).append('table');

      function render(text: string): void {
        // autoType infers each value: empty → null, true/false, NaN, numbers, ISO dates, else strings.
        const rows = d3.csvParse(text, d3.autoType);
        table
          .selectAll('thead')
          .data([rows.columns])
          .join('thead')
          .selectAll('th')
          .data((d) => d)
          .join('th')
          .text((d) => d);
        table
          .selectAll('tbody')
          .data([rows])
          .join('tbody')
          .selectAll('tr')
          .data((d) => d)
          .join('tr')
          .selectAll('td')
          .data((row) => rows.columns.map((c) => (row as Record<string, unknown>)[c]))
          .join('td')
          .style('color', (v) => color[typeOf(v)] ?? '#ccc')
          .attr('title', typeOf)
          .text((v) => `${show(v)}`)
          .append('small')
          .text((v) => ` ${typeOf(v)}`);
      }

      if (preview) {
        // Cards type the sample out a few characters at a time and re-parse on every step.
        stage.every(70, (i) => {
          const n = (i * 3) % (sample.length + 60);
          const text = sample.slice(0, Math.min(n, sample.length));
          source.text(text);
          render(text);
        });
      } else {
        source.property('value', sample).on('input', (event) => render((event.target as HTMLTextAreaElement).value));
        render(sample);
      }
    },
    { height: 380 },
  );

export default mount;
