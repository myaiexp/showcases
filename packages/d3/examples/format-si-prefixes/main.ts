// One value from nano to tera: "~s" picks a prefix, formatPrefix keeps one
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const m = { left: 14, right: 14 };
      const x = d3.scaleLog([1e-9, 1e12], [m.left, width - m.right]);
      const axisY = height - 30;

      // One adaptive format and two fixed ones; precisionPrefix picks digits for a 0.1k step.
      const rows = [
        { label: 'd3.format("~s")', f: d3.format('~s'), color: '#7cc4ff' },
        { label: 'd3.format(".3s")', f: d3.format('.3s'), color: '#9be38a' },
        { label: 'd3.formatPrefix(",.0", 1e-6)', f: d3.formatPrefix(',.0', 1e-6), color: '#ffd166' },
        { label: `d3.formatPrefix(".${d3.precisionPrefix(1e2, 1e3)}", 1e3)`, f: d3.formatPrefix(`.${d3.precisionPrefix(1e2, 1e3)}`, 1e3), color: '#ef8a6c' },
      ];
      const big = preview ? 15 : 28;
      const rowH = (axisY - 20) / rows.length;

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      const texts = rows.map((r, i) => {
        const y = 10 + i * rowH + rowH * 0.7;
        if (!preview) svg.append('text').attr('x', m.left).attr('y', y).attr('fill', r.color).attr('font-size', 13).attr('font-family', 'ui-monospace, monospace').text(r.label);
        return svg
          .append('text')
          .attr('x', width - m.right)
          .attr('y', y)
          .attr('text-anchor', 'end')
          .attr('fill', r.color)
          .attr('font-size', big)
          .attr('font-family', 'ui-monospace, monospace');
      });

      // A log axis labelled with SI prefixes: one tick per power of a thousand.
      const ticks = d3.range(-9, 13, 3).map((e) => 10 ** e);
      svg
        .append('g')
        .attr('transform', `translate(0,${axisY})`)
        .call(d3.axisBottom(x).tickValues(ticks).tickFormat(d3.format('~s')));
      const marker = svg.append('path').attr('d', d3.symbol(d3.symbolTriangle, 60)()).attr('fill', '#fff');

      // A d3.timer sweeps the exponent back and forth.
      stage.own(
        d3.timer((elapsed) => {
          const t = (1 - Math.cos(elapsed / 3200)) / 2;
          const v = 10 ** (-9 + 21 * t) * 1.2345;
          texts.forEach((text, i) => text.text(rows[i]?.f(v) ?? ''));
          marker.attr('transform', `translate(${x(Math.min(1e12, v))},${axisY - 6}) rotate(180)`);
        }),
      );
      stage.root.append(svg.node()!);
    },
    { height: 360 },
  );

export default mount;
