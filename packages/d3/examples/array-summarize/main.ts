// A strip of random-normal values with the d3-array summary statistics drawn
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const m = { l: 12, r: 12, t: 24, b: 28 };
      const x = d3.scaleLinear([-4, 4], [m.l, width - m.r]);
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(stage.preview ? 5 : 9));
      const band = svg.append('rect').attr('y', m.t).attr('height', height - m.t - m.b).attr('fill', '#4c9be8').attr('fill-opacity', 0.12);
      const dots = svg.append('g').attr('fill', '#9db4d0');
      const marks = svg.append('g');
      const label = svg.append('text').attr('x', m.l).attr('y', 15).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 9 : 12).attr('font-family', 'ui-monospace, monospace');
      let n = 80, seed = 1;

      function draw(): void {
        const normal = d3.randomNormal.source(d3.randomLcg(seed))(0.3, 1.1);
        const data = d3.range(n).map(() => normal());
        const jitter = d3.randomLcg(seed + 99);
        const mean = d3.mean(data)!, sd = d3.deviation(data)!;
        const [lo, hi] = d3.extent(data) as [number, number];
        const q = [0.25, 0.5, 0.75].map((p) => d3.quantile(data, p)!);
        const least = d3.least(data, (a, b) => Math.abs(a) - Math.abs(b))!, greatest = d3.greatest(data)!;
        band.attr('x', x(mean - sd)).attr('width', x(mean + sd) - x(mean - sd));
        dots.selectAll('circle').data(data).join('circle').attr('cx', (d) => x(d)).attr('cy', (_, i) => m.t + 12 + jitter() * (height - m.t - m.b - 24)).attr('r', stage.preview ? 2 : 3);
        const items: [string, number, string][] = [['min', lo, '#7d8da3'], ['Q1', q[0]!, '#4cc9a0'], ['median', q[1]!, '#4cc9a0'], ['Q3', q[2]!, '#4cc9a0'], ['max', hi, '#7d8da3'], ['mean', mean, '#e9c46a'], ['least |x|', least, '#e76f51'], ['greatest', greatest, '#e76f51']];
        const g = marks.selectAll<SVGGElement, (typeof items)[number]>('g').data(items, (d) => d[0]).join((e) => {
          const gg = e.append('g');
          gg.append('line').attr('y1', m.t).attr('y2', height - m.b).attr('stroke-width', 2);
          gg.append('text').attr('font-size', stage.preview ? 0 : 10).attr('text-anchor', 'middle').attr('y', height - m.b + 24);
          return gg;
        });
        g.select('line').attr('x1', (d) => x(d[1])).attr('x2', (d) => x(d[1])).attr('stroke', (d) => d[2]);
        g.select('text').attr('x', (d) => x(d[1])).attr('fill', (d) => d[2]).text((d) => d[0]);
        label.text(stage.preview ? `n ${n} · mean ${mean.toFixed(2)} · sd ${sd.toFixed(2)}` : `n ${n} · mean ${mean.toFixed(2)} · median ${q[1]!.toFixed(2)} · deviation ${sd.toFixed(2)} · extent ${lo.toFixed(1)}…${hi.toFixed(1)}`);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'sample size', [5, 400, 1], n, (v) => ((n = v), draw()));
      else stage.every(1400, () => {
        seed += 1;
        n = 40 + ((seed * 37) % 80);
        draw();
      });
    },
    { height: 280 },
  );

export default mount;
