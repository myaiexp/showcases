// packSiblings on circles of random radius, re-run as circles are added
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
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [-width / 2, -height / 2, width, height]);
      stage.root.append(svg.node()!);
      const rnd = d3.randomLogNormal.source(d3.randomLcg(15));
      const pool = d3.range(200).map(() => rnd(0, 0.6)());
      const color = d3.scaleSequential(d3.interpolateCool).domain([0, 1]);
      const g = svg.append('g');
      const label = svg.append('text').attr('x', -width / 2 + 8).attr('y', -height / 2 + 16).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      let n = 0;

      function draw(count: number): void {
        n = count;
        const raw = pool.slice(0, count).map((r) => ({ r, x: 0, y: 0 }));
        d3.packSiblings(raw);
        // packSiblings sets x and y but leaves the scale to us: fit the cloud to the box.
        const extent = d3.max(raw, (d) => Math.hypot(d.x, d.y) + d.r) ?? 1;
        const k = (Math.min(width, height) / 2 - 8) / extent;
        label.text(`packSiblings(${count} circles)`);
        g.selectAll<SVGCircleElement, { r: number; x: number; y: number }>('circle').data(raw).join('circle')
          .attr('cx', (d) => d.x * k).attr('cy', (d) => d.y * k).attr('r', (d) => d.r * k - 0.6)
          .attr('fill', (d) => color(Math.hypot(d.x, d.y) / extent)).attr('fill-opacity', 0.85);
      }
      draw(60);
      if (stage.bar) slider(stage.bar, 'circles', [2, 200, 1], 60, draw);
      else stage.every(220, (i) => draw(3 + (i % 70)));
    },
    { height: 480 },
  );

export default mount;
