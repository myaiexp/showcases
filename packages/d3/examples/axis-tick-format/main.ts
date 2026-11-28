// tickFormat with five format specifiers, one axis each
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const m = 22;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const x = d3.scaleLinear([0, 1], [m, width - m]);
      const n = stage.preview ? 3 : 8;

      const rows: { spec: string; axis: () => d3.Axis<d3.NumberValue> }[] = [
        { spec: '"$,.0f"', axis: () => d3.axisBottom(x).ticks(n).tickFormat(d3.format('$,.0f')) },
        { spec: '"~s"', axis: () => d3.axisBottom(x).ticks(n).tickFormat(d3.format('~s')) },
        { spec: '".0%"', axis: () => d3.axisBottom(x).ticks(n).tickFormat(d3.format('.0%')) },
        { spec: '".1e"', axis: () => d3.axisBottom(x).ticks(n).tickFormat(d3.format('.1e')) },
        { spec: '(d, i) => i + ": " + d', axis: () => d3.axisBottom(x).ticks(n).tickFormat((d, i) => `${i}:${d}`) },
      ];
      const colors = d3.schemeSet2;
      const step = (height - 10) / rows.length;
      const gs = rows.map((r, i) => {
        svg.append('text').attr('x', m).attr('y', 12 + i * step).attr('fill', colors[i]!).attr('font-size', stage.preview ? 9 : 12).attr('font-family', 'ui-monospace, monospace').text(`tickFormat(${r.spec})`);
        return svg.append('g').attr('transform', `translate(0,${i * step + 16})`).attr('color', colors[i]!);
      });
      const draw = (dur: number): void => gs.forEach((g, i) => g.transition().duration(dur).call(rows[i]!.axis()));
      draw(0);
      const domains = [[0, 1], [0, 5000], [0, 2_500_000], [0.2, 0.9], [0, 0.0004]];
      stage.every(stage.preview ? 1500 : 2200, (i) => {
        x.domain(domains[i % domains.length]!);
        draw(700);
      });
    },
    { height: 360 },
  );

export default mount;
