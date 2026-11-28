// The same scale with four tick strategies stacked, domain drifting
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
      const m = { left: 14, right: 14 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const x = d3.scaleLinear([0, 1000], [m.left, width - m.right]);
      let count = 6;

      const rows = [
        { label: 'axis.ticks(count)', color: '#4c9be8', make: () => d3.axisBottom(x).ticks(count) },
        { label: 'axis.ticks(count, "~s")', color: '#4cc9a0', make: () => d3.axisBottom(x).ticks(count, '~s') },
        { label: 'axis.tickArguments([count / 2, "$.0f"])', color: '#e9c46a', make: () => d3.axisBottom(x).tickArguments([Math.round(count / 2), '$.0f']) },
        { label: 'axis.tickValues([min, mid, max])', color: '#e76f51', make: () => d3.axisBottom(x).tickValues([...x.domain(), x.invert((m.left + width - m.right) / 2)]).tickFormat(d3.format('.1f')) },
      ];
      const step = (height - 24) / rows.length;
      const gs = rows.map((r, i) => {
        svg.append('text').attr('x', m.left).attr('y', 14 + i * step).attr('fill', r.color).attr('font-size', stage.preview ? 9 : 12).attr('font-family', 'ui-monospace, monospace').text(r.label);
        return svg.append('g').attr('transform', `translate(0,${i * step + 18})`).attr('color', r.color);
      });
      const draw = (dur: number): void => gs.forEach((g, i) => g.transition().duration(dur).call(rows[i]!.make()));
      draw(0);

      if (stage.bar) slider(stage.bar, 'count', [2, 20, 1], count, (v) => ((count = v), draw(200)));
      const domains = [[0, 1000], [250, 340], [0, 12], [-3000, 9000]];
      stage.every(stage.preview ? 1800 : 2600, (i) => {
        const d = domains[i % domains.length]!;
        x.domain(d);
        if (stage.preview) count = [4, 8, 5, 10][i % 4]!;
        draw(900);
      });
    },
    { height: 320 },
  );

export default mount;
