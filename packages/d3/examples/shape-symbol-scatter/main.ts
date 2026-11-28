// Symbols as scatter markers
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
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
      const m = { t: 18, r: 14, b: 26, l: 34 };
      const cats = ['north', 'south', 'east', 'west', 'centre'];
      const shape = d3.scaleOrdinal(cats, d3.symbolsStroke);
      const color = d3.scaleOrdinal(cats, d3.schemeTableau10);
      const size = d3.scaleSqrt([0, 1], [20, 260]);
      const x = d3.scaleLinear([0, 1], [m.l, width - m.r]);
      const y = d3.scaleLinear([0, 1], [height - m.b, m.t]);
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(5));
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5));
      const normal = d3.randomNormal.source(d3.randomLcg(3))(0, 0.09);
      const rnd = d3.randomUniform.source(d3.randomLcg(4))(0.2, 0.8);
      const centres = cats.map(() => [rnd(), rnd()] as const);
      const data = d3.range(70).map((i) => { const c = i % cats.length; return { c: cats[c]!, x: centres[c]![0] + normal(), y: centres[c]![1] + normal(), s: rnd(), ph: rnd() * 6 }; });
      const pts = svg.append('g').attr('fill', 'none').attr('stroke-width', 1.6).selectAll('path').data(data).join('path').attr('stroke', (d) => color(d.c));
      const legend = svg.append('g').attr('transform', `translate(${m.l + 8},${m.t})`);
      cats.forEach((c, i) => legend.append('path').attr('transform', `translate(${i * (stage.preview ? 54 : 80)},0)`).attr('d', d3.symbol(shape(c), 70)()).attr('fill', 'none').attr('stroke', color(c)));
      cats.forEach((c, i) => legend.append('text').attr('x', i * (stage.preview ? 54 : 80) + 9).attr('dy', '0.35em').attr('fill', 'currentColor').attr('font-size', 10).text(c));
      stage.own(d3.timer((t) => {
        pts.attr('transform', (d) => `translate(${x(d.x + 0.02 * Math.sin(t / 900 + d.ph))},${y(d.y + 0.02 * Math.cos(t / 1100 + d.ph))})`)
          .attr('d', (d) => d3.symbol().type(shape(d.c)).size(size(d.s * (0.75 + 0.25 * Math.sin(t / 700 + d.ph))))());
      }));
    },
    { height: 380 },
  );

export default mount;
