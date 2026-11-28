// Rows written by csvFormat, tsvFormat and dsvFormat("|"), quoted where needed
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Values that need quoting in one format and not another: commas, tabs, pipes, quotes, newlines.
const rows = [
  { name: 'plain', note: 'nothing to escape', when: new Date(Date.UTC(2024, 0, 2)) },
  { name: 'comma', note: 'red, green, blue', when: new Date(Date.UTC(2024, 1, 3, 9, 30)) },
  { name: 'pipe', note: 'left | right', when: null },
  { name: 'quote', note: 'say "cheese"', when: new Date(Date.UTC(2024, 2, 4)) },
  { name: 'tab', note: 'a\tb', when: new Date(Date.UTC(2024, 3, 5)) },
  { name: 'newline', note: 'two\nlines', when: new Date(Date.UTC(2024, 4, 6)) },
];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      // Three writers over the same rows; dsvFormat makes one for any single-character delimiter.
      const writers = [
        { label: 'd3.csvFormat(rows)', text: d3.csvFormat(rows) },
        { label: 'd3.tsvFormat(rows)', text: d3.tsvFormat(rows) },
        { label: 'd3.dsvFormat("|").format(rows)', text: d3.dsvFormat('|').format(rows) },
      ];
      // Cards are too narrow for three columns: they show one writer at a time, full width.
      const colW = preview ? width : width / writers.length;
      const fs = preview ? 8 : 12;
      const lineH = fs * 1.35;

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]).attr('font-family', 'ui-monospace, monospace');
      const cols = svg
        .selectAll('g')
        .data(writers)
        .join('g')
        .attr('transform', (_, i) => `translate(${i * colW + 8},0)`)
        .attr('display', (_, i) => (preview && i > 0 ? 'none' : null));
      cols.append('text').attr('y', 16).attr('fill', '#ffd166').attr('font-size', preview ? 8 : 12).text((d) => d.label);
      // Each output line is one text; tabs and newlines inside quoted values are shown as ⇥ and ↵.
      const lines = cols
        .selectAll('text.line')
        .data((d) => d.text.replace(/"([^"]|"")*"/g, (q) => q.replace(/\t/g, '⇥').replace(/\n/g, '↵')).split('\n'))
        .join('text')
        .attr('class', 'line')
        .attr('y', (_, i) => 34 + i * lineH)
        .attr('font-size', fs)
        .attr('xml:space', 'preserve')
        .text((d) => d.replace(/\t/g, '⇥ '));

      // Rows light up in turn: the quoted ones are where each format differs.
      const quoted = (line: string): boolean => line.includes('"');
      stage.every(900, (i) => {
        const k = (i % rows.length) + 1; // skip the header line
        if (preview && k === 1) cols.attr('display', (_, j) => (j === Math.floor(i / rows.length) % writers.length ? null : 'none')).attr('transform', 'translate(8,0)');
        lines
          .attr('fill', (d, j) => (j === k ? (quoted(d) ? '#ef8a6c' : '#7cc4ff') : j === 0 ? '#9be38a' : '#bbb'))
          .attr('font-weight', (_, j) => (j === k ? 700 : 400));
      });
      stage.root.append(svg.node()!);
    },
    { height: 300 },
  );

export default mount;
