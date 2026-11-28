// Linear scale: interpolate
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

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
      const pairs: [string, string][] = [['#ffd60a', '#0a2a8c'], ['#e63946', '#2a9d8f'], ['#f72585', '#4cc9f0'], ['#fefae0', '#6a040f']];
      const methods: [string, (a: string, b: string) => (t: number) => string][] = [
        ['interpolateRgb', d3.interpolateRgb],
        ['interpolateRgb.gamma(2.2)', d3.interpolateRgb.gamma(2.2)],
        ['interpolateHsl', d3.interpolateHsl],
        ['interpolateLab', d3.interpolateLab],
        ['interpolateHcl', d3.interpolateHcl],
        ['interpolateCubehelix', d3.interpolateCubehelix],
      ];
      const rows = stage.preview ? 5 : methods.length;
      const rowH = (height - 16) / rows;
      const n = 80;
      const x = d3.scaleBand(d3.range(n), [96, width - 8]);
      const g = svg.append('g');

      function draw(pair: number): void {
        const [a, b] = pairs[pair % pairs.length] ?? pairs[0]!;
        const rowsSel = g.selectAll<SVGGElement, (typeof methods)[number]>('g').data(methods.slice(0, rows), (d) => d[0]).join((enter) => {
          const r = enter.append('g');
          r.append('text').attr('x', 8).attr('fill', 'currentColor').attr('font-size', 10).attr('dy', '0.35em').text((d) => d[0].replace('interpolate', ''));
          return r;
        }).attr('transform', (_, i) => `translate(0,${8 + i * rowH})`);
        rowsSel.select('text').attr('y', rowH / 2 - 2);
        rowsSel.each(function (d) {
          // The scale this example is about: the colour pair as range, one interpolate method each.
          const color = d3.scaleLinear<string>().domain([0, n - 1]).range([a, b]).interpolate(d[1]);
          d3.select(this).selectAll('rect').data(d3.range(n)).join('rect').attr('x', (i) => x(i) ?? 0).attr('width', x.bandwidth() + 0.5)
            .attr('height', rowH - 4).attr('rx', 1).transition().duration(500).attr('fill', (i) => color(i));
        });
      }

      let pair = 0;
      if (stage.bar) select(stage.bar, 'colours', pairs.map((p) => p.join(' → ')), pairs[0]!.join(' → '), (v) => draw((pair = pairs.findIndex((p) => p.join(' → ') === v))));
      draw(0);
      if (stage.preview) stage.every(2200, (i) => draw(i));
    },
    { height: 340 },
  );

export default mount;
