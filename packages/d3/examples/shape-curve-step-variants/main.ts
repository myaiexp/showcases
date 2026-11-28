// Step and bump curves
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
      const kinds: [string, d3.CurveFactory][] = [['curveStep', d3.curveStep], ['curveStepBefore', d3.curveStepBefore], ['curveStepAfter', d3.curveStepAfter], ['curveBumpX', d3.curveBumpX], ['curveBumpY', d3.curveBumpY]];
      const rows = stage.preview ? 4 : 5;
      const rh = height / rows;
      const random = d3.randomUniform.source(d3.randomLcg(9))(0.15, 1);
      const color = d3.scaleOrdinal(kinds.map((k) => k[0]), d3.schemeSet2);
      const g = svg.selectAll('g').data(kinds.slice(0, rows)).join('g').attr('transform', (_, i) => `translate(0,${i * rh})`);
      g.append('text').attr('x', 8).attr('y', 14).attr('fill', 'currentColor').attr('font-size', stage.preview ? 8 : 11).text((d) => d[0]);
      const fills = g.append('path').attr('fill-opacity', 0.25).attr('fill', (d) => color(d[0]));
      const lines = g.append('path').attr('fill', 'none').attr('stroke-width', 2.5).attr('stroke', (d) => color(d[0]));
      const dotsG = g.append('g');
      function draw(): void {
        const data = d3.range(9).map(() => random());
        const x = d3.scaleLinear([0, 8], [24, width - 24]);
        const y = d3.scaleLinear([0, 1], [rh - 6, 18]);
        g.each(function (d, i) {
          const area = d3.area<number>().x((_, k) => x(k)).y0(rh - 6).y1((v) => y(v)).curve(d[1]);
          const line = d3.line<number>().x((_, k) => x(k)).y((v) => y(v)).curve(d[1]);
          const s = d3.select(this);
          s.select('path:nth-of-type(1)').transition().duration(700).attr('d', area(data));
          s.select('path:nth-of-type(2)').transition().duration(700).attr('d', line(data));
          s.select('g').selectAll('circle').data(data).join('circle').attr('r', 3).attr('fill', '#fff').transition().duration(700).attr('cx', (_, k) => x(k)).attr('cy', (v) => y(v));
          void i;
        });
      }
      void fills; void lines; void dotsG;
      draw();
      stage.every(2200, draw);
    },
    { height: 440 },
  );

export default mount;
