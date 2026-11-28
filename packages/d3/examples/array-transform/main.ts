// What cross, merge, pairs, zip and transpose make of small arrays
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

type G = d3.Selection<SVGGElement, undefined, null, undefined>;
const fns = ['cross', 'merge', 'pairs', 'zip', 'transpose'] as const;
type Fn = (typeof fns)[number];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const fs = stage.preview ? 10 : 13;
      const layer = svg.append('g');
      const label = svg.append('text').attr('x', 10).attr('y', 17).attr('fill', '#e9c46a').attr('font-size', fs + 1).attr('font-family', 'ui-monospace, monospace');
      const color = d3.scaleOrdinal(d3.schemeTableau10);
      const cell = Math.min(34, (width - 40) / 12);

      const chip = (g: G, x: number, y: number, text: string, fill: string): void => {
        const c = g.append('g').attr('transform', `translate(${x},${y})`);
        c.append('rect').attr('width', cell * 0.92).attr('height', cell * 0.8).attr('rx', 4).attr('fill', fill).attr('fill-opacity', 0.85);
        c.append('text').attr('x', cell * 0.46).attr('y', cell * 0.46).attr('text-anchor', 'middle').attr('fill', '#0b0f14').attr('font-size', fs - 2).attr('font-family', 'ui-monospace, monospace').text(text);
      };
      const row = (g: G, x: number, y: number, vals: (string | number)[], fill: (v: string | number, i: number) => string): void => vals.forEach((v, i) => chip(g, x + i * cell, y, String(v), fill(v, i)));
      const tag = (g: G, x: number, y: number, t: string): void => void g.append('text').attr('x', x).attr('y', y).attr('fill', '#9db4d0').attr('font-size', fs - 1).attr('font-family', 'ui-monospace, monospace').text(t);

      function show(fn: Fn): void {
        layer.selectAll('*').remove();
        const g = layer.append('g').attr('transform', 'translate(10,34)');
        label.text(`d3.${fn}(…)`);
        const A = ['a', 'b', 'c', 'd'], B = [1, 2, 3];
        if (fn === 'cross') {
          tag(g, 0, 0, 'cross(A, B) → grid');
          row(g, 0, 8, A, (v) => color(String(v)));
          B.forEach((n, i) => chip(g, -cell * 0, 8 + (i + 1) * cell * 0.95, String(n), '#9db4d0'));
          d3.cross(A, B).forEach(([a, b], i) => chip(g, cell * (A.indexOf(a!) + 1.1), 8 + cell * 0.95 * (B.indexOf(b!) + 1), `${a}${b}`, color(a!)));
        } else if (fn === 'merge') {
          tag(g, 0, 0, 'merge([[a, b], [c], [d, e, f]])');
          const nest = [['a', 'b'], ['c'], ['d', 'e', 'f']];
          nest.forEach((r, i) => row(g, 0, 8 + i * cell, r, (_, j) => color(String(i) + j)));
          tag(g, 0, 8 + 3 * cell + 22, '→ one flat array');
          row(g, 0, 8 + 3 * cell + 30, d3.merge(nest), (v) => color(String(v)));
        } else if (fn === 'pairs') {
          tag(g, 0, 0, 'pairs([a, b, c, d])');
          row(g, 0, 8, A, (v) => color(String(v)));
          d3.pairs(A).forEach(([p, q], i) => {
            chip(g, i * cell * 1.0, 8 + cell + 16, `${p}${q}`, color(String(p)));
          });
          tag(g, 0, 8 + cell * 2 + 34, `→ ${d3.pairs(A).length} neighbouring pairs`);
        } else if (fn === 'zip') {
          tag(g, 0, 0, 'zip([a, b, c], [1, 2, 3], [x, y, z])');
          const cols: (string | number)[][] = [['a', 'b', 'c'], [1, 2, 3], ['x', 'y', 'z']];
          cols.forEach((r, i) => row(g, 0, 8 + i * cell * 0.95, r, (_, j) => color(String(j))));
          d3.zip(...cols).forEach((tuple, j) => tuple.forEach((v, i) => chip(g, cell * 4.6 + j * cell * 0.95, 8 + i * cell * 0.95, String(v), color(String(j)))));
        } else {
          tag(g, 0, 0, 'transpose(matrix)');
          const mx = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];
          mx.forEach((r, i) => row(g, 0, 8 + i * cell * 0.95, r, (_, j) => color(String(j))));
          d3.transpose(mx).forEach((r, i) => row(g, cell * 5.5, 8 + i * cell * 0.95, r, (_, j) => color(String(i))));
        }
      }
      show('cross');
      if (stage.bar) select(stage.bar, 'function', fns, 'cross', show);
      else stage.every(1800, (i) => show(fns[(i + 1) % fns.length]!));
    },
    { height: 340 },
  );

export default mount;
