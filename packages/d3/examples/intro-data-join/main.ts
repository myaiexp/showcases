// A data join drawing bars: new arrays arrive, bars enter, update and exit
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
      const m = { top: 20, right: 12, bottom: 28, left: 12 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);

      const rand = d3.randomUniform.source(d3.randomLcg(7))(8, 100);
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const y = d3.scaleLinear().domain([0, 100]).range([height - m.bottom, m.top]);
      const gx = svg.append('g').attr('transform', `translate(0,${height - m.bottom})`);
      const bars = svg.append('g');
      const label = svg.append('text').attr('x', m.left).attr('y', 14).attr('fill', '#9db4d0').attr('font-size', 12).attr('font-family', 'ui-monospace, monospace');
      const color = d3.scaleSequential(d3.interpolateTurbo).domain([0, 100]);

      function update(): void {
        const n = Math.round(4 + rand() / 100 * 9);
        const data = d3.range(n).map((i) => ({ key: letters[i]!, value: rand() }));
        const x = d3.scaleBand(data.map((d) => d.key), [m.left, width - m.right]).padding(0.2);
        label.text(stage.preview ? `${n} values · selection.join` : `data = ${n} values  ·  join(enter, update, exit)`);
        gx.transition().duration(700).call(d3.axisBottom(x).tickSizeOuter(0));
        bars
          .selectAll<SVGRectElement, (typeof data)[number]>('rect')
          .data(data, (d) => d.key)
          .join(
            (enter) => enter.append('rect').attr('x', (d) => x(d.key)!).attr('width', x.bandwidth()).attr('y', y(0)).attr('height', 0).attr('fill', (d) => color(d.value)).attr('rx', 2),
            (up) => up,
            (exit) => exit.transition().duration(700).attr('y', y(0)).attr('height', 0).remove(),
          )
          .transition()
          .duration(700)
          .attr('x', (d) => x(d.key)!)
          .attr('width', x.bandwidth())
          .attr('y', (d) => y(d.value))
          .attr('height', (d) => y(0) - y(d.value))
          .attr('fill', (d) => color(d.value));
      }
      update();
      stage.every(1800, update);
      if (stage.bar) button(stage.bar, 'New data', update);
    },
    { height: 360 },
  );

export default mount;
