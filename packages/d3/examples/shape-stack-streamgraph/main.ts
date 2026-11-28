// Stack: a streamgraph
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
      const n = 24;
      const k = 60;
      let seed = 5;
      const x = d3.scaleLinear([0, k - 1], [0, width]);
      const y = d3.scaleLinear([0, 1], [height, 0]);
      const color = d3.scaleSequential(d3.interpolateRainbow).domain([0, n]);
      const layers = svg.append('g').selectAll('path').data(d3.range(n)).join('path').attr('fill', (i) => d3.interpolateRgb(color(i), '#0b0b14')(0.15));
      layers.attr('stroke', '#0b0b14').attr('stroke-width', 0.4);
      function bumps(): number[][] {
        const random = d3.randomUniform.source(d3.randomLcg(seed++))(0, 1);
        return d3.range(n).map(() => {
          const a = Array.from({ length: k }, () => 0.04 * random());
          for (let b = 0; b < 4; b++) {
            const cx = random() * k, h = 10 * random() * random(), w = 0.1 + 0.8 * random();
            for (let i = 0; i < k; i++) { const z = (i / k - cx / k) * (1 / w) * 4; a[i]! += h * Math.exp(-z * z * 12) * 0.2; }
          }
          return a;
        });
      }
      function draw(): void {
        const data = bumps();
        const series = d3.stack<number, number>().keys(d3.range(n)).value((_, key) => 0 + 0 * key).offset(d3.stackOffsetWiggle).order(d3.stackOrderInsideOut);
        // the stack reads rows; one row per x, one column per layer
        const rowsData = d3.range(k).map((i) => data.map((layer) => layer[i]!));
        const s = d3.stack<number[], number>().keys(d3.range(n)).value((d, key) => d[key]!).offset(d3.stackOffsetWiggle).order(d3.stackOrderInsideOut)(rowsData);
        void series;
        y.domain([d3.min(s, (l) => d3.min(l, (d) => d[0]))!, d3.max(s, (l) => d3.max(l, (d) => d[1]))!]);
        const area = d3.area<d3.SeriesPoint<number[]>>().x((_, i) => x(i)).y0((d) => y(d[0])).y1((d) => y(d[1])).curve(d3.curveBasis);
        layers.data(s).transition().duration(1400).attr('d', area);
      }
      draw();
      if (stage.bar) button(stage.bar, 'regrow', draw);
      stage.every(3200, draw);
    },
    { height: 380 },
  );

export default mount;
