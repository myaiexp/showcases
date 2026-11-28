// Categorical schemes as ordinal ranges
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const schemes: Record<string, readonly string[]> = {
  schemeCategory10: d3.schemeCategory10,
  schemeAccent: d3.schemeAccent,
  schemeDark2: d3.schemeDark2,
  schemeObservable10: d3.schemeObservable10,
  schemePaired: d3.schemePaired,
  schemePastel1: d3.schemePastel1,
  schemePastel2: d3.schemePastel2,
  schemeSet1: d3.schemeSet1,
  schemeSet2: d3.schemeSet2,
  schemeSet3: d3.schemeSet3,
  schemeTableau10: d3.schemeTableau10,
};

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3
        .create('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', [0, 0, width, height])
        .attr('font-family', 'system-ui, sans-serif')
        .attr('font-size', stage.preview ? 10 : 12);
      stage.root.append(svg.node()!);
      const names = Object.keys(schemes);
      const rowH = Math.min(20, (height - 76) / names.length);
      const rows = svg.append('g').selectAll('g').data(names).join('g').attr('transform', (_, i) => `translate(10,${10 + i * (rowH + 2)})`);
      rows.append('text').attr('y', rowH / 2).attr('dy', '0.35em').attr('font-size', 10).attr('fill', 'currentColor').text((d) => d.replace('scheme', ''));
      rows.each(function (name) {
        const colors = schemes[name]!;
        const w = Math.min(14, (width - 130) / colors.length);
        d3.select(this).selectAll('rect').data(colors).join('rect').attr('x', (_, i) => 100 + i * w).attr('width', w - 1).attr('height', rowH).attr('fill', (d) => d);
      });
      const chart = svg.append('g').attr('transform', `translate(10,${height - 40})`);
      const hi = svg.append('rect').attr('x', 4).attr('width', width - 8).attr('height', rowH + 4).attr('rx', 3).attr('fill', 'none').attr('stroke', '#fff');

      function draw(name: string): void {
        const scheme = schemes[name]!;
        // the scheme as the range of an ordinal scale, one colour per stacked segment
        const color = d3.scaleOrdinal(d3.range(scheme.length), scheme);
        const x = d3.scaleLinear([0, scheme.length], [0, width - 20]);
        chart.selectAll('rect').data(d3.range(scheme.length)).join('rect').attr('y', 0).attr('height', 32).attr('x', (d) => x(d)).attr('width', x(1) - x(0) - 2).attr('fill', (d) => color(d));
        hi.attr('y', 8 + names.indexOf(name) * (rowH + 2));
      }
      let name = names[0]!;
      if (stage.bar) select(stage.bar, 'scheme', names, name, (v) => draw((name = v)));
      draw(name);
      if (stage.preview) stage.every(900, (i) => draw(names[i % names.length]!));
    },
    { height: 420 },
  );

export default mount;
