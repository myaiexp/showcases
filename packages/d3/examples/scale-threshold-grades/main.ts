// Threshold scale: explicit cut points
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
      const svg = d3
        .create('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', [0, 0, width, height])
        .attr('font-family', 'system-ui, sans-serif')
        .attr('font-size', stage.preview ? 10 : 12);
      stage.root.append(svg.node()!);
      const m = { t: 30, r: 14, b: 28, l: 30 };
      const normal = d3.randomNormal.source(d3.randomLcg(8))(62, 17);
      const scores = d3.range(160).map(() => Math.max(0, Math.min(100, normal())));
      const x = d3.scaleLinear([0, 100], [m.l, width - m.r]);
      const bins = d3.bin().domain([0, 100]).thresholds(25)(scores);
      const y = d3.scaleLinear([0, d3.max(bins, (b) => b.length)!], [height - m.b, m.t]);
      const grade = d3.scaleThreshold<number, string>().range(['#e63946', '#f4a261', '#e9c46a', '#8ac926', '#2a9d8f']).domain([50, 60, 70, 85]);
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(10));
      const bars = svg.append('g').selectAll('rect').data(bins).join('rect').attr('x', (d) => x(d.x0!) + 1).attr('width', (d) => Math.max(0, x(d.x1!) - x(d.x0!) - 1))
        .attr('y', (d) => y(d.length)).attr('height', (d) => y(0) - y(d.length));
      const marks = svg.append('g');
      const note = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('');

      function draw(cuts: number[]): void {
        grade.domain(cuts);
        bars.attr('fill', (d) => grade((d.x0! + d.x1!) / 2));
        marks.selectAll('line').data(cuts).join('line').attr('x1', (d) => x(d)).attr('x2', (d) => x(d)).attr('y1', m.t - 6).attr('y2', height - m.b).attr('stroke', '#fff').attr('stroke-dasharray', '4 3');
        const ext = grade.range().map((c) => grade.invertExtent(c).map((e) => (e === undefined ? '' : Math.round(e))).join('–'));
        note.text(stage.preview ? `thresholds [${cuts.map((c) => c.toFixed(0))}]` : `thresholds [${cuts.map((c) => c.toFixed(0))}]  ·  classes ${ext.join(' | ')}`);
      }
      let cuts = [50, 60, 70, 85];
      if (stage.bar) {
        ['fail below', 'D below', 'C below', 'B below'].forEach((label, i) =>
          slider(stage.bar!, label, [10, 98, 1], cuts[i]!, (v) => { cuts = cuts.map((c, j) => (j === i ? v : c)); draw([...cuts].sort(d3.ascending)); }),
        );
        draw(cuts);
      } else stage.own(d3.timer((t) => draw([45 + 10 * Math.sin(t / 900), 58 + 6 * Math.sin(t / 1100), 70 + 8 * Math.cos(t / 800), 85 + 8 * Math.sin(t / 1000)])));
    },
    { height: 340 },
  );

export default mount;
