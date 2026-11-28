// Quantile against quantize
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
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
      const m = 20;
      let seed = 3;
      const colors = d3.schemeYlGnBu[5]!;
      const x = d3.scaleLinear([0, 100], [m, width - m]);
      const rows = [{ name: 'scaleQuantize (equal widths)', y: height * 0.28 }, { name: 'scaleQuantile (equal counts)', y: height * 0.66 }];
      rows.forEach((r) => svg.append('text').attr('x', m).attr('y', r.y - 40).attr('fill', '#9aa3b2').text(r.name));
      const axis = svg.append('g').attr('transform', `translate(0,${height - 18})`).call(d3.axisBottom(x).ticks(8));
      void axis;
      const cuts = svg.append('g');
      const dots = svg.append('g');

      function draw(): void {
        const gamma = d3.randomGamma.source(d3.randomLcg(seed++))(2, 9);
        const data = d3.range(60).map(() => Math.min(99, gamma()));
        const quantize = d3.scaleQuantize<string>().domain([0, 100]).range(colors);
        const quantile = d3.scaleQuantile<string>().domain(data).range(colors);
        const bounds = [quantize.thresholds(), quantile.quantiles()];
        cuts.selectAll('*').remove();
        bounds.forEach((b, i) => cuts.append('g').selectAll('line').data(b).join('line').attr('x1', (d) => x(d)).attr('x2', (d) => x(d)).attr('y1', rows[i]!.y - 30).attr('y2', rows[i]!.y + 30).attr('stroke', '#fff').attr('stroke-opacity', 0.5).attr('stroke-dasharray', '3 3'));
        // a strip plot: each value sits at its x, jittered up and down so crowded values stay legible
        const jitter = d3.randomUniform.source(d3.randomLcg(seed))(-1, 1);
        const rowsData = [quantize, quantile].flatMap((s, i) => data.map((v) => ({ v, i, s, dy: jitter() * 26 })));
        dots.selectAll<SVGCircleElement, (typeof rowsData)[number]>('circle').data(rowsData).join('circle').attr('r', 3.5).attr('cx', (d) => x(d.v))
          .attr('cy', (d) => rows[d.i]!.y + d.dy).attr('stroke', '#0007').transition().duration(700).attr('fill', (d) => d.s(d.v));
      }
      draw();
      if (stage.bar) button(stage.bar, 'new sample', draw);
      else stage.every(2500, draw);
    },
    { height: 340 },
  );

export default mount;
