// The running error of naive summation against fsum and an Adder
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
      const m = { t: 30, r: 12, b: 26, l: 52 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const N = 6000;
      const terms = new Array<number>(N).fill(0.1);
      // Naive running error: sum so far minus the exact answer (k / 10), sampled every 40 terms.
      const naive: [number, number][] = [];
      let s = 0;
      const adder = new d3.Adder();
      const exactErr: [number, number][] = [];
      const fs: [number, number][] = [];
      for (let k = 1; k <= N; k++) {
        s += terms[k - 1]!;
        adder.add(terms[k - 1]!);
        if (k % 40 === 0) {
          naive.push([k, s - k / 10]);
          exactErr.push([k, +adder - k / 10]);
          fs.push([k, d3.fsum(terms.slice(0, k)) - k / 10]);
        }
      }
      const x = d3.scaleLinear([0, N], [m.l, width - m.r]);
      const ext = d3.max(naive, (d) => Math.abs(d[1]))! * 1.2;
      const y = d3.scaleLinear([-ext, ext], [height - m.b, m.t]);
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(6, '~s'));
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5, '.1e'));
      svg.append('line').attr('x1', m.l).attr('x2', width - m.r).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', '#566a85');
      const line = d3.line<[number, number]>().x((d) => x(d[0])).y((d) => y(d[1]));
      const series: [string, [number, number][], string][] = [['plain +', naive, '#e76f51'], ['d3.Adder', exactErr, '#4cc9a0'], ['d3.fsum', fs, '#4c9be8']];
      const paths = series.map(([, d, c], i) => svg.append('path').attr('fill', 'none').attr('stroke', c).attr('stroke-width', 2 + (2 - i) * 0.5).attr('d', line(d)));
      series.forEach(([name, , c], i) => svg.append('text').attr('x', m.l + 8 + i * (stage.preview ? 62 : 90)).attr('y', 17).attr('fill', c).attr('font-size', stage.preview ? 10 : 12).attr('font-family', 'ui-monospace, monospace').text(name));
      const note = svg.append('text').attr('x', width - m.r).attr('y', 17).attr('text-anchor', 'end').attr('fill', '#9db4d0').attr('font-size', stage.preview ? 9 : 12).attr('font-family', 'ui-monospace, monospace');
      function show(k: number): void {
        const sub = (d: [number, number][]) => d.filter((p) => p[0] <= k);
        paths.forEach((p, i) => p.attr('d', line(sub(series[i]![1]))));
        note.attr('display', stage.preview ? 'none' : null).text(`${k} × 0.1 → plain ${naive.filter((p) => p[0] <= k).at(-1)?.[1].toExponential(1) ?? '0'}`);
      }
      show(N);
      if (stage.bar) slider(stage.bar, 'terms', [40, N, 40], N, show);
      else stage.every(60, (i) => show(Math.max(40, ((i * 120) % (N + 1200)) > N ? N : (i * 120) % (N + 1200))));
    },
    { height: 360 },
  );

export default mount;
