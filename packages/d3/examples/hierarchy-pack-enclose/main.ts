// The smallest circle around moving discs
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Disc { x: number; y: number; r: number; vx: number; vy: number; i: number }

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const rnd = d3.randomLcg(40);
      const discs: Disc[] = d3.range(stage.preview ? 7 : 10).map((i) => ({ x: width * (0.2 + 0.6 * rnd()), y: height * (0.25 + 0.5 * rnd()), r: 8 + rnd() * 22, vx: (rnd() - 0.5) * 1.2, vy: (rnd() - 0.5) * 1.2, i }));
      const color = d3.scaleSequential(d3.interpolatePlasma).domain([0, discs.length]);
      const enclosure = svg.append('circle').attr('fill', '#e9c46a').attr('fill-opacity', 0.07).attr('stroke', '#e9c46a').attr('stroke-width', 2).attr('stroke-dasharray', '6 4');
      const centre = svg.append('circle').attr('r', 3).attr('fill', '#e9c46a');
      const nodes = svg.append('g').selectAll<SVGCircleElement, Disc>('circle').data(discs).join('circle').attr('fill', (d) => color(d.i)).attr('fill-opacity', 0.9).attr('cursor', 'grab');
      const label = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const held = new Set<Disc>();
      nodes.call(d3.drag<SVGCircleElement, Disc>().on('start', (_, d) => held.add(d)).on('drag', (e, d) => {
        d.x = e.x;
        d.y = e.y;
      }).on('end', (_, d) => held.delete(d)));

      stage.own(
        d3.timer(() => {
          for (const d of discs) {
            if (held.has(d)) continue;
            d.x += d.vx;
            d.y += d.vy;
            if (d.x < d.r + 40 || d.x > width - d.r - 40) d.vx *= -1;
            if (d.y < d.r + 40 || d.y > height - d.r - 20) d.vy *= -1;
          }
          const c = d3.packEnclose(discs);
          enclosure.attr('cx', c.x).attr('cy', c.y).attr('r', c.r);
          centre.attr('cx', c.x).attr('cy', c.y);
          nodes.attr('cx', (d) => d.x).attr('cy', (d) => d.y).attr('r', (d) => d.r);
          label.text(`packEnclose → r = ${c.r.toFixed(1)}`);
        }),
      );
    },
    { height: 440 },
  );

export default mount;
